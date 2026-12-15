
from pymongo import MongoClient
from bson import ObjectId
from config import MONGO_URL

if not MONGO_URL:
    raise ValueError("MONGO_URL is missing from .env")

# ==========================================
# MONGODB CONNECTION
# ==========================================

client = MongoClient(
    MONGO_URL,
    serverSelectionTimeoutMS=10000
)

db = client.get_default_database()

if db is None:
    raise ValueError("Database name missing from MONGO_URL")


# ==========================================
# COLLECTIONS
# ==========================================

products_collection = db["products"]
users_collection = db["users"]
orders_collection = db["orders"]
activities_collection = db["productactivities"]


# ==========================================
# DATABASE CONNECTION CHECK
# ==========================================

def check_database():
    client.admin.command("ping")

    return {
        "status": "connected",
        "database": db.name
    }


# ==========================================
# GET AVAILABLE PRODUCTS
# ==========================================

def get_products(limit=1000):

    cursor = products_collection.find(
        {"available": True}
    ).limit(limit)

    products = []

    for product in cursor:
        product["_id"] = str(product["_id"])
        products.append(product)

    return products


# ==========================================
# GET USER PRODUCT ACTIVITIES
# ==========================================

def get_user_activities(user_id, limit=500):

    if not isinstance(user_id, ObjectId):
        user_id = ObjectId(str(user_id))

    cursor = activities_collection.find(
        {"userId": user_id}
    ).sort(
        "createdAt", -1
    ).limit(limit)

    activities = []

    for activity in cursor:

        created_at = activity.get("createdAt")

        activities.append({
            "productId": activity.get("productId"),
            "event": activity.get("event"),
            "sizeOrAge": activity.get("sizeOrAge", "N/A"),
            "createdAt": (
                created_at.isoformat()
                if created_at else None
            )
        })

    return activities