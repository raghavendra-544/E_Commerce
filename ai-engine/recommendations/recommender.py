
from collections import defaultdict
from datetime import datetime, timezone, timedelta
from math import exp, log1p, log, sqrt
import re

import numpy as np
from bson import ObjectId
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from database.mongodb import (
    products_collection,
    orders_collection,
    users_collection,
    activities_collection
)


# --------------------------------------------------
# 1. CONFIGURATION
# --------------------------------------------------

ACTIVITY_WEIGHTS = {
    "view": 1.0,
    "click": 2.0,
    "add_to_cart": 3.0,
    "purchase": 5.0
}

CONTENT_WEIGHT = 0.45
COLLABORATIVE_WEIGHT = 0.35
POPULARITY_WEIGHT = 0.20

RECENCY_HALF_LIFE_DAYS = 30
MAX_ACTIVITY_RECORDS = 50000
MAX_PER_CATEGORY = 6


# --------------------------------------------------
# 2. HELPER FUNCTIONS
# --------------------------------------------------

def normalize_product_name(name):

    name = str(name).lower()
    name = re.sub(r"[^a-z0-9\s]", "", name)

    return re.sub(r"\s+", " ", name).strip()


def safe_quantity(value, default=1.0):

    try:
        quantity = float(value)

        if not np.isfinite(quantity) or quantity <= 0:
            return default

        return quantity

    except (TypeError, ValueError):
        return default


def get_object_id(user_id):

    if isinstance(user_id, ObjectId):
        return user_id

    try:
        return ObjectId(str(user_id))

    except Exception:
        return None


def get_recency_factor(created_at):

    if not isinstance(created_at, datetime):
        return 0.5

    if created_at.tzinfo is None:
        created_at = created_at.replace(
            tzinfo=timezone.utc
        )

    now = datetime.now(timezone.utc)

    age_seconds = max(
        0,
        (now - created_at).total_seconds()
    )

    age_days = age_seconds / 86400

    # Exponential time decay.
    # Interaction importance reduces by half
    # every 30 days.

    return exp(
        -log(2) * age_days / RECENCY_HALF_LIFE_DAYS
    )


def add_interaction(user_items, user_id, item_id, score):

    if not user_id or not item_id or score <= 0:
        return

    user_items[user_id][item_id] += score


# --------------------------------------------------
# 3. PRODUCT DATA
# --------------------------------------------------

def get_product_data():

    return list(
        products_collection.find({
            "available": True
        })
    )


# --------------------------------------------------
# 4. CURRENT USER INTERACTION HISTORY
# --------------------------------------------------

def get_user_history(user_id):

    history = defaultdict(float)

    purchased_products = set()
    carted_products = set()

    user_object_id = get_object_id(user_id)

    if user_object_id is None:
        return {}, set(), set()

    current_user = str(user_object_id)

    # ----------------------------------------------
    # CART INTERACTIONS
    # ----------------------------------------------

    user = users_collection.find_one({
        "_id": user_object_id
    })

    if user:

        for item in user.get("cartData", []):

            item_id = str(item.get("itemId", ""))

            quantity = safe_quantity(
                item.get("quantity", 1)
            )

            if item_id:

                history[item_id] = max(
                    history[item_id],
                    2.0 * quantity
                )

                carted_products.add(item_id)

    # ----------------------------------------------
    # PURCHASE INTERACTIONS
    # ----------------------------------------------

    orders = orders_collection.find({
        "userId": {
            "$in": [user_object_id, current_user]
        },
        "status": {
            "$ne": "Cancelled"
        }
    })

    for order in orders:

        for item in order.get("items", []):

            item_id = str(item.get("itemId", ""))

            quantity = safe_quantity(
                item.get("quantity", 1)
            )

            if item_id:

                history[item_id] = max(
                    history[item_id],
                    4.0 * quantity
                )

                purchased_products.add(item_id)

    # ----------------------------------------------
    # BEHAVIOUR-BASED ACTIVITIES
    # ----------------------------------------------

    activity_totals = defaultdict(float)

    activities = activities_collection.find({
        "userId": {
            "$in": [user_object_id, current_user]
        },
        "event": {
            "$in": list(ACTIVITY_WEIGHTS.keys())
        }
    }).sort(
        "createdAt", -1
    ).limit(MAX_ACTIVITY_RECORDS)

    for activity in activities:

        item_id = str(activity.get("productId", ""))
        event = activity.get("event")

        if not item_id:
            continue

        base_weight = ACTIVITY_WEIGHTS.get(event, 0)

        if base_weight <= 0:
            continue

        recency = get_recency_factor(
            activity.get("createdAt")
        )

        activity_totals[item_id] += (
            base_weight * recency
        )

        if event == "purchase":
            purchased_products.add(item_id)

    # ----------------------------------------------
    # COMBINE HISTORY
    # ----------------------------------------------

    for item_id, activity_score in activity_totals.items():

        history[item_id] = max(
            history[item_id],
            activity_score
        )

    return (
        dict(history),
        purchased_products,
        carted_products
    )


# --------------------------------------------------
# 5. CONTENT-BASED FILTERING
# --------------------------------------------------

def build_content_similarity(products):

    documents = []

    for product in products:

        name = str(product.get("name", ""))
        category = str(product.get("category", ""))

        # Give category additional importance.

        document = f"{name} {category} {category}"

        documents.append(document)

    if not documents:
        return np.zeros((0, 0))

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        sublinear_tf=True
    )

    try:

        matrix = vectorizer.fit_transform(documents)

        return cosine_similarity(matrix)

    except ValueError:

        return np.zeros(
            (len(products), len(products))
        )


# --------------------------------------------------
# 6. POPULARITY-BASED FILTERING
# --------------------------------------------------

def calculate_popularity(products):

    popularity = defaultdict(float)

    orders = orders_collection.find({
        "status": {
            "$ne": "Cancelled"
        }
    })

    for order in orders:

        for item in order.get("items", []):

            item_id = str(item.get("itemId", ""))

            quantity = safe_quantity(
                item.get("quantity", 1)
            )

            if item_id:
                popularity[item_id] += quantity

    scores = np.array([
        log1p(
            popularity[str(product.get("id", ""))]
        )
        for product in products
    ], dtype=float)

    maximum = scores.max() if len(scores) else 0

    if maximum > 0:
        scores /= maximum

    return scores


# --------------------------------------------------
# 7. BUILD ALL USERS' INTERACTION PROFILES
# --------------------------------------------------

def build_all_user_profiles():

    # user_id -> product_id -> interaction score

    order_scores = defaultdict(
        lambda: defaultdict(float)
    )

    cart_scores = defaultdict(
        lambda: defaultdict(float)
    )

    activity_scores = defaultdict(
        lambda: defaultdict(float)
    )

    # ----------------------------------------------
    # A. PURCHASE HISTORY FROM ORDERS
    # ----------------------------------------------

    orders = orders_collection.find({
        "status": {
            "$ne": "Cancelled"
        }
    })

    for order in orders:

        user_id = str(order.get("userId", ""))

        if not user_id:
            continue

        for item in order.get("items", []):

            item_id = str(item.get("itemId", ""))

            quantity = safe_quantity(
                item.get("quantity", 1)
            )

            if item_id:

                order_scores[user_id][item_id] += (
                    4.0 * quantity
                )

    # ----------------------------------------------
    # B. CURRENT CART HISTORY FOR ALL USERS
    # ----------------------------------------------

    users = users_collection.find(
        {},
        {
            "_id": 1,
            "cartData": 1
        }
    )

    for user in users:

        user_id = str(user.get("_id", ""))

        if not user_id:
            continue

        for item in user.get("cartData", []):

            item_id = str(item.get("itemId", ""))

            quantity = safe_quantity(
                item.get("quantity", 1)
            )

            if item_id:

                cart_scores[user_id][item_id] = max(
                    cart_scores[user_id][item_id],
                    2.0 * quantity
                )

    # ----------------------------------------------
    # C. ALL USERS' BEHAVIOUR ACTIVITIES
    # ----------------------------------------------

    activities = activities_collection.find({
        "event": {
            "$in": list(ACTIVITY_WEIGHTS.keys())
        }
    }).sort(
        "createdAt", -1
    ).limit(MAX_ACTIVITY_RECORDS)

    for activity in activities:

        user_id = str(activity.get("userId", ""))
        item_id = str(activity.get("productId", ""))
        event = activity.get("event")

        if not user_id or not item_id:
            continue

        base_weight = ACTIVITY_WEIGHTS.get(event, 0)

        if base_weight <= 0:
            continue

        recency = get_recency_factor(
            activity.get("createdAt")
        )

        activity_scores[user_id][item_id] += (
            base_weight * recency
        )

    # ----------------------------------------------
    # D. COMBINE ALL INTERACTIONS
    # ----------------------------------------------

    all_users = (
        set(order_scores)
        | set(cart_scores)
        | set(activity_scores)
    )

    user_product = defaultdict(dict)

    for user_id in all_users:

        all_product_ids = (
            set(order_scores[user_id])
            | set(cart_scores[user_id])
            | set(activity_scores[user_id])
        )

        for item_id in all_product_ids:

            order_score = order_scores[user_id].get(
                item_id, 0
            )

            cart_score = cart_scores[user_id].get(
                item_id, 0
            )

            activity_score = activity_scores[user_id].get(
                item_id, 0
            )

            # Use maximum instead of summing all sources.
            # This prevents double-counting the same
            # purchase or cart interaction.

            user_product[user_id][item_id] = max(
                order_score,
                cart_score,
                activity_score
            )

    return user_product


# --------------------------------------------------
# 8. BEHAVIOUR-AWARE COLLABORATIVE FILTERING
# --------------------------------------------------

def calculate_collaborative_scores(
    user_id,
    history,
    products
):

    collaborative_scores = np.zeros(
        len(products),
        dtype=float
    )

    current_user = str(user_id)

    current_vector = history

    current_norm = sqrt(
        sum(
            value ** 2
            for value in current_vector.values()
        )
    )

    if current_norm == 0:
        return collaborative_scores

    # Build interaction profiles for all customers.

    user_product = build_all_user_profiles()

    product_index = {
        str(product.get("id", "")): index
        for index, product in enumerate(products)
    }

    weighted_scores = np.zeros(
        len(products),
        dtype=float
    )

    total_similarity = 0.0

    # ----------------------------------------------
    # COMPARE WITH OTHER CUSTOMERS
    # ----------------------------------------------

    for other_user, other_items in user_product.items():

        if other_user == current_user:
            continue

        shared_items = (
            set(current_vector)
            .intersection(other_items)
        )

        if not shared_items:
            continue

        dot_product = sum(
            current_vector[item] * other_items[item]
            for item in shared_items
        )

        other_norm = sqrt(
            sum(
                value ** 2
                for value in other_items.values()
            )
        )

        denominator = current_norm * other_norm

        if denominator == 0:
            continue

        similarity = dot_product / denominator

        if similarity <= 0:
            continue

        total_similarity += similarity

        # ------------------------------------------
        # RECOMMEND PRODUCTS FROM SIMILAR CUSTOMERS
        # ------------------------------------------

        for item_id, interaction_score in other_items.items():

            if item_id in current_vector:
                continue

            index = product_index.get(item_id)

            if index is None:
                continue

            weighted_scores[index] += (
                similarity * log1p(interaction_score)
            )

    # ----------------------------------------------
    # NORMALIZE COLLABORATIVE SCORES
    # ----------------------------------------------

    if total_similarity > 0:

        collaborative_scores = (
            weighted_scores / total_similarity
        )

        maximum = collaborative_scores.max()

        if maximum > 0:
            collaborative_scores /= maximum

    return collaborative_scores


# --------------------------------------------------
# 9. HYBRID RECOMMENDATION ENGINE
# --------------------------------------------------

def recommend_products(user_id, limit=10):

    products = get_product_data()

    if not products:
        return []

    # ----------------------------------------------
    # VALIDATE LIMIT
    # ----------------------------------------------

    try:
        limit = int(limit)

    except (TypeError, ValueError):
        limit = 10

    limit = max(1, min(limit, 100))

    # ----------------------------------------------
    # REMOVE DUPLICATE PRODUCT IDS
    # ----------------------------------------------

    unique_products = []
    seen_ids = set()

    for product in products:

        product_id = str(product.get("id", ""))

        if not product_id or product_id in seen_ids:
            continue

        seen_ids.add(product_id)
        unique_products.append(product)

    products = unique_products

    if not products:
        return []

    product_ids = [
        str(product.get("id", ""))
        for product in products
    ]

    product_index = {
        product_id: index
        for index, product_id in enumerate(product_ids)
    }

    # ----------------------------------------------
    # USER HISTORY
    # ----------------------------------------------

    (
        history,
        purchased_products,
        carted_products
    ) = get_user_history(user_id)

    # ----------------------------------------------
    # CONTENT-BASED SCORES
    # ----------------------------------------------

    similarity_matrix = build_content_similarity(
        products
    )

    content_scores = np.zeros(
        len(products),
        dtype=float
    )

    known_history = {
        item_id: weight
        for item_id, weight in history.items()
        if item_id in product_index
    }

    total_history_weight = sum(
        known_history.values()
    )

    if total_history_weight > 0:

        for product_position in range(len(products)):

            score = 0.0

            for history_id, weight in known_history.items():

                history_position = product_index[history_id]

                score += (
                    similarity_matrix[
                        product_position,
                        history_position
                    ] * weight
                )

            content_scores[product_position] = (
                score / total_history_weight
            )

    maximum = content_scores.max()

    if maximum > 0:
        content_scores /= maximum

    # ----------------------------------------------
    # POPULARITY SCORES
    # ----------------------------------------------

    popularity_scores = calculate_popularity(
        products
    )

    # ----------------------------------------------
    # COLLABORATIVE SCORES
    # ----------------------------------------------

    collaborative_scores = calculate_collaborative_scores(
        user_id,
        history,
        products
    )

    # ----------------------------------------------
    # HYBRID SCORING
    # ----------------------------------------------

    recommendations = []

    for index, product in enumerate(products):

        product_id = product_ids[index]

        # Exclude purchased products.

        if product_id in purchased_products:
            continue

        # Exclude products currently in cart.

        if product_id in carted_products:
            continue

        content_score = content_scores[index]

        collaborative_score = (
            collaborative_scores[index]
        )

        popularity_score = popularity_scores[index]

        final_score = (
            CONTENT_WEIGHT * content_score
            + COLLABORATIVE_WEIGHT * collaborative_score
            + POPULARITY_WEIGHT * popularity_score
        )

        recommendations.append({
            "product": product,
            "score": float(final_score)
        })

    # ----------------------------------------------
    # SORT RECOMMENDATIONS
    # ----------------------------------------------

    recommendations.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    # ----------------------------------------------
    # REMOVE DUPLICATES AND BALANCE CATEGORIES
    # ----------------------------------------------

    result = []

    seen_ids = set()
    seen_names = set()

    category_counts = defaultdict(int)

    for item in recommendations:

        product = item["product"]

        product_id = str(product.get("id", ""))

        product_name = normalize_product_name(
            product.get("name", "")
        )

        category = str(
            product.get("category", "unknown")
        ).lower()

        if not product_id or product_id in seen_ids:
            continue

        if not product_name or product_name in seen_names:
            continue

        if category_counts[category] >= MAX_PER_CATEGORY:
            continue

        product_copy = dict(product)

        if product_copy.get("_id") is not None:
            product_copy["_id"] = str(
                product_copy["_id"]
            )

        product_copy["recommendation_score"] = round(
            item["score"], 4
        )

        result.append(product_copy)

        seen_ids.add(product_id)
        seen_names.add(product_name)

        category_counts[category] += 1

        if len(result) >= limit:
            break

    return result