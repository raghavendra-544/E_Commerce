
import io
import pickle
import threading

from pathlib import Path

import requests

from PIL import Image

from database.mongodb import products_collection


# ==========================================
# CONFIGURATION
# ==========================================

MODEL_NAME = "openai/clip-vit-base-patch32"

CACHE_FILE = Path(__file__).parent / "product_embeddings.pkl"

DEVICE = "cpu"

model = None
processor = None

_model_lock = threading.Lock()


# ==========================================
# LOAD CLIP MODEL LAZILY
# ==========================================

def load_clip_model():

    global model, processor

    if model is None:

        with _model_lock:

            # Check again after acquiring the lock.
            if model is None:

                import torch

                from transformers import (
                    CLIPModel,
                    CLIPProcessor
                )

                print("Loading FashionMart CLIP model...")

                processor = CLIPProcessor.from_pretrained(
                    MODEL_NAME
                )

                loaded_model = CLIPModel.from_pretrained(
                    MODEL_NAME
                )

                loaded_model.to(
                    torch.device(DEVICE)
                )

                loaded_model.eval()

                model = loaded_model

                print("CLIP model loaded successfully.")

    return model, processor


# ==========================================
# GENERATE IMAGE EMBEDDING
# ==========================================

def generate_image_embedding(image):

    import torch
    import torch.nn.functional as F

    clip_model, clip_processor = load_clip_model()

    image = image.convert("RGB")

    inputs = clip_processor(
        images=image,
        return_tensors="pt"
    )

    inputs = {
        key: value.to(torch.device(DEVICE))
        for key, value in inputs.items()
    }

    with torch.inference_mode():

        vision_output = clip_model.vision_model(
            pixel_values=inputs["pixel_values"]
        )

        features = clip_model.visual_projection(
            vision_output.pooler_output
        )

        features = F.normalize(
            features,
            p=2,
            dim=-1
        )

    return features.squeeze(0).cpu()


# ==========================================
# DOWNLOAD PRODUCT IMAGE
# ==========================================

def download_product_image(image_url):

    response = requests.get(
        image_url,
        timeout=20
    )

    response.raise_for_status()

    image = Image.open(
        io.BytesIO(response.content)
    ).convert("RGB")

    return image


# ==========================================
# BUILD PRODUCT IMAGE INDEX
# ==========================================

def build_visual_index():

    print("Building FashionMart visual index...")

    products = products_collection.find({
        "available": True
    })

    indexed_products = []

    total = 0
    failed = 0

    for product in products:

        image_url = (
            product.get("image")
            or product.get("image_url")
        )

        if not image_url:
            failed += 1
            continue

        try:

            image = download_product_image(image_url)

            embedding = generate_image_embedding(image)

            indexed_products.append({

                "mongoId": str(product["_id"]),

                "id": product.get("id"),

                "name": product.get("name", "Unknown Product"),

                "image": image_url,

                "category": product.get("category", ""),

                "new_price": product.get("new_price", 0),

                "old_price": product.get("old_price", 0),

                "available": product.get("available", True),

                "embedding": embedding.tolist()

            })

            total += 1

            print(
                f"Indexed {total}: {product.get('name')}"
            )

        except Exception as error:

            failed += 1

            print(
                f"Could not index {product.get('name')}: {error}"
            )

    CACHE_FILE.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with open(CACHE_FILE, "wb") as file:

        pickle.dump(
            indexed_products,
            file
        )

    print("Visual index completed.")

    return {
        "status": "success",
        "indexed_products": total,
        "failed_products": failed
    }


# ==========================================
# LOAD CACHED PRODUCT INDEX
# ==========================================

def load_visual_index():

    if not CACHE_FILE.exists():

        build_visual_index()

    with open(CACHE_FILE, "rb") as file:

        products = pickle.load(file)

    if not products:
        raise ValueError(
            "No product images could be indexed."
        )

    return products


# ==========================================
# SEARCH SIMILAR PRODUCTS
# ==========================================

def search_similar_products(uploaded_image, limit=10):

    import torch
    import torch.nn.functional as F

    products = load_visual_index()

    query_embedding = generate_image_embedding(
        uploaded_image
    )

    product_embeddings = torch.tensor(
        [
            product["embedding"]
            for product in products
        ],
        dtype=torch.float32
    )

    product_embeddings = F.normalize(
        product_embeddings,
        p=2,
        dim=1
    )

    similarity_scores = torch.mv(
        product_embeddings,
        query_embedding
    )

    top_indices = torch.argsort(
        similarity_scores,
        descending=True
    )[:limit]

    results = []

    for index in top_indices:

        product = products[index.item()].copy()

        product.pop("embedding", None)

        product["similarity_score"] = round(
            similarity_scores[index].item(),
            4
        )

        results.append(product)

    return results