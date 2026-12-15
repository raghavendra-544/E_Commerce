
import re

from database.mongodb import get_products


STOP_WORDS = {
    "i", "me", "my", "a", "an", "the", "for", "to",
    "of", "and", "or", "with", "in", "on", "at",
    "suggest", "show", "find", "recommend", "looking",
    "want", "need", "give", "some", "please", "best",
    "good", "suitable", "available", "fashionmart",
    "can", "you", "help", "what", "which", "is",
    "are", "do", "have", "get"
}

CATEGORY_ALIASES = {
    "men": {"men", "man", "male", "mens"},
    "women": {"women", "woman", "female", "womens"},
    "kid": {"kid", "kids", "child", "children", "boy", "boys", "girl", "girls"}
}

PRODUCT_ALIASES = {
    "shirt": {"shirt", "shirts"},
    "tshirt": {"tshirt", "tshirts", "tee", "tees"},
    "jeans": {"jean", "jeans", "denim"},
    "trouser": {"trouser", "trousers", "pants"},
    "hoodie": {"hoodie", "hoodies"},
    "sweatshirt": {"sweatshirt", "sweatshirts"},
    "jacket": {"jacket", "jackets"},
    "dress": {"dress", "dresses"},
    "top": {"top", "tops"},
    "kurta": {"kurta", "kurtas"}
}


def tokenize(text):
    words = re.findall(r"[a-z0-9]+", str(text).lower())

    return [
        word for word in words
        if word not in STOP_WORDS and len(word) > 1
    ]


def detect_category(keywords):
    for category, aliases in CATEGORY_ALIASES.items():
        if any(word in aliases for word in keywords):
            return category

    return None


def expand_keywords(keywords):
    expanded = set(keywords)

    for canonical, aliases in PRODUCT_ALIASES.items():
        if any(word in aliases for word in keywords):
            expanded.update(aliases)

    return expanded


def search_products(query, limit=8):

    if not isinstance(query, str) or not query.strip():
        return []

    if not isinstance(limit, int) or isinstance(limit, bool) or limit < 1:
        raise ValueError("Limit must be a positive integer.")

    all_products = get_products(limit=1000)

    keywords = tokenize(query)

    if not keywords:
        return []

    requested_category = detect_category(keywords)
    expanded_keywords = expand_keywords(keywords)

    results = []

    for product in all_products:

        if not product.get("available", False):
            continue

        name = str(product.get("name", ""))
        category = str(product.get("category", "")).lower()

        # Enforce the requested customer category.
        if requested_category and category != requested_category:
            continue

        name_words = set(tokenize(name))

        score = 0

        for keyword in expanded_keywords:
            if keyword in name_words:
                score += 5

        # Exact product-type matching receives extra weight.
        for canonical, aliases in PRODUCT_ALIASES.items():
            if expanded_keywords.intersection(aliases):
                if name_words.intersection(aliases):
                    score += 8
                else:
                    # Avoid recommending a different garment type.
                    score = 0
                    break

        if score > 0:
            results.append({
                "id": product.get("id"),
                "_id": product.get("_id"),
                "name": name,
                "category": category,
                "image": product.get("image"),
                "new_price": product.get("new_price"),
                "old_price": product.get("old_price"),
                "available": True,
                "score": score
            })

    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    for product in results:
        product.pop("score", None)

    return results[:limit]
