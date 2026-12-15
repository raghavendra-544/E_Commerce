
import io

from urllib.request import Request, urlopen
from urllib.parse import urlsplit

from fastapi import (
    FastAPI,
    HTTPException,
    Query,
    UploadFile,
    File
)

from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from pydantic import BaseModel
from PIL import Image, UnidentifiedImageError
from bson import ObjectId

from database.mongodb import check_database, get_products

from recommendations.recommender import recommend_products

from visual_search.search import (
    build_visual_index,
    search_similar_products
)

from garment_extraction import extract_garment_from_image
from assistant.chat_service import chat_with_products


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="FashionMart AI",
    description="AI-powered Fashion E-commerce Platform",
    version="1.0.0"
)


# --------------------------------------------------
# AI SHOPPING ASSISTANT REQUEST MODEL
# --------------------------------------------------

class ShoppingAssistantRequest(BaseModel):

    message: str

# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "https://e-commerce-frontend-syf0.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# HOME
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "project": "FashionMart AI",
        "status": "running",
        "modules": [
            "Hybrid Recommendation System",
            "AI Visual Search",
            "AI Shopping Assistant",
            "AR Virtual Try-On"
        ]
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health():

    return {
        "status": "healthy"
    }


# --------------------------------------------------
# DATABASE STATUS
# --------------------------------------------------

@app.get("/database/status")
def database_status():

    try:

        return check_database()

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"MongoDB connection failed: {str(error)}"
        )


# --------------------------------------------------
# GET PRODUCTS
# --------------------------------------------------

@app.get("/products")
def products(
    limit: int = Query(default=20, ge=1, le=100)
):

    try:

        data = get_products(limit)

        return {
            "count": len(data),
            "products": data
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve products: {str(error)}"
        )


# --------------------------------------------------
# AI SHOPPING ASSISTANT
# --------------------------------------------------

@app.post("/assistant/chat")
def shopping_assistant(
    request: ShoppingAssistantRequest
):

    message = request.message.strip()

    if not message:

        raise HTTPException(
            status_code=400,
            detail="Please enter a message."
        )

    if len(message) > 2000:

        raise HTTPException(
            status_code=400,
            detail="Message must not exceed 2000 characters."
        )

    try:

        result = chat_with_products(message)

        return {
            "success": True,
            "reply": result["reply"],
            "product_count": result["product_count"],
            "products": result["products"]
        }

    except Exception as error:

        print(
            "AI Shopping Assistant Error:",
            str(error)
        )

        raise HTTPException(
            status_code=500,
            detail="AI Shopping Assistant is temporarily unavailable. Please try again."
        )

# --------------------------------------------------
# HYBRID RECOMMENDATIONS
# --------------------------------------------------

@app.get("/recommendations/{user_id}")
def recommendations(
    user_id: str,
    limit: int = Query(default=10, ge=1, le=50)
):

    if not ObjectId.is_valid(user_id):

        raise HTTPException(
            status_code=400,
            detail="Invalid user ID"
        )

    try:

        result = recommend_products(
            ObjectId(user_id),
            limit
        )

        return {
            "count": len(result),
            "recommendations": result
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# --------------------------------------------------
# BUILD VISUAL SEARCH INDEX
# --------------------------------------------------

@app.post("/visual-search/index")
def create_visual_index():

    try:

        result = build_visual_index()

        return {
            "message": "Visual search index created successfully",
            **result
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Could not build visual index: {str(error)}"
        )


# --------------------------------------------------
# AI VISUAL SEARCH
# --------------------------------------------------

@app.post("/visual-search/upload")
async def visual_search_upload(
    file: UploadFile = File(...),
    limit: int = Query(default=10, ge=1, le=50)
):

    if (
        not file.content_type
        or not file.content_type.startswith("image/")
    ):

        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image file."
        )

    try:

        image_data = await file.read()

        if not image_data:

            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty."
            )

        if len(image_data) > 10 * 1024 * 1024:

            raise HTTPException(
                status_code=413,
                detail="Image size must not exceed 10 MB."
            )

        try:

            uploaded_image = Image.open(
                io.BytesIO(image_data)
            ).convert("RGB")

        except (UnidentifiedImageError, OSError):

            raise HTTPException(
                status_code=400,
                detail="Uploaded file is not a valid image."
            )

        results = search_similar_products(
            uploaded_image,
            limit
        )

        return {
            "message": "Visual search completed successfully",
            "count": len(results),
            "products": results
        }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Visual search failed: {str(error)}"
        )

    finally:

        await file.close()


# --------------------------------------------------
# VIRTUAL TRY-ON REQUEST MODEL
# --------------------------------------------------

class VirtualTryOnRequest(BaseModel):

    image_url: str

    garment_type: str = "upper"


# --------------------------------------------------
# AUTOMATIC AI VIRTUAL TRY-ON
# --------------------------------------------------

@app.post("/virtual-tryon/extract")
def virtual_tryon_extract(
    request: VirtualTryOnRequest
):

    try:

        image_url = request.image_url.strip()

        # ------------------------------------------
        # VALIDATE IMAGE URL
        # ------------------------------------------

        parsed_url = urlsplit(image_url)

        if (
            parsed_url.scheme != "https"
            or parsed_url.hostname != "res.cloudinary.com"
            or parsed_url.port is not None
            or parsed_url.username is not None
            or parsed_url.password is not None
        ):

            raise HTTPException(
                status_code=400,
                detail="Only valid FashionMart Cloudinary product images are supported."
            )

        if request.garment_type not in ["upper", "full"]:

            raise HTTPException(
                status_code=400,
                detail="Garment type must be upper or full."
            )

        # ------------------------------------------
        # DOWNLOAD PRODUCT IMAGE
        # ------------------------------------------

        image_request = Request(
            image_url,
            headers={
                "User-Agent": "FashionMart-AI/1.0"
            }
        )

        with urlopen(
            image_request,
            timeout=20
        ) as response:

            content_type = response.headers.get(
                "Content-Type",
                ""
            )

            if not content_type.startswith("image/"):

                raise HTTPException(
                    status_code=400,
                    detail="Product URL does not contain a valid image."
                )

            image_data = response.read(
                10 * 1024 * 1024 + 1
            )

        if not image_data:

            raise HTTPException(
                status_code=400,
                detail="Product image is empty."
            )

        if len(image_data) > 10 * 1024 * 1024:

            raise HTTPException(
                status_code=413,
                detail="Product image must not exceed 10 MB."
            )

        # ------------------------------------------
        # OPEN PRODUCT IMAGE
        # ------------------------------------------

        try:

            product_image = Image.open(
                io.BytesIO(image_data)
            ).convert("RGB")

        except (UnidentifiedImageError, OSError):

            raise HTTPException(
                status_code=400,
                detail="Could not read the product image."
            )

        # ------------------------------------------
        # EXTRACT GARMENT
        # ------------------------------------------

        garment_png = extract_garment_from_image(
            product_image,
            garment_type=request.garment_type
        )

        # ------------------------------------------
        # CONVERT TO PNG RESPONSE
        # ------------------------------------------

        image_buffer = io.BytesIO()

        garment_png.save(
            image_buffer,
            format="PNG"
        )

        image_buffer.seek(0)

        return StreamingResponse(
            image_buffer,
            media_type="image/png",
            headers={
                "Content-Disposition": 'inline; filename="garment.png"',
                "Cache-Control": "no-store"
            }
        )

    except HTTPException:
        raise

    except Exception as error:

        print(
            "Virtual Try-On Extraction Error:",
            str(error)
        )

        raise HTTPException(
            status_code=500,
            detail=f"Garment extraction failed: {str(error)}"
        )
