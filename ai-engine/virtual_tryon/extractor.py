
import io
import torch
import numpy as np

from PIL import Image, ImageFilter
from transformers import (
    SegformerImageProcessor,
    SegformerForSemanticSegmentation
)
from torch.nn.functional import interpolate


MODEL_NAME = "mattmdjaga/segformer_b2_clothes"

_processor = None
_model = None
_device = "cuda" if torch.cuda.is_available() else "cpu"


def load_model():
    global _processor, _model

    if _processor is None or _model is None:
        print("Loading FashionMart garment extraction model...")

        _processor = SegformerImageProcessor.from_pretrained(
            MODEL_NAME
        )

        _model = SegformerForSemanticSegmentation.from_pretrained(
            MODEL_NAME
        )

        _model.to(_device)
        _model.eval()

        print(f"Garment extraction model loaded on {_device}")

    return _processor, _model


def extract_garment(image: Image.Image) -> bytes:
    processor, model = load_model()

    original = image.convert("RGB")
    original_width, original_height = original.size

    inputs = processor(
        images=original,
        return_tensors="pt"
    )

    inputs = {
        key: value.to(_device)
        for key, value in inputs.items()
    }

    with torch.inference_mode():
        outputs = model(**inputs)

    logits = interpolate(
        outputs.logits,
        size=(original_height, original_width),
        mode="bilinear",
        align_corners=False
    )

    segmentation = logits.argmax(dim=1)[0].cpu().numpy()

    # Extract upper-body garments and dresses.
    garment_labels = set()

    for label_id, label_name in model.config.id2label.items():
        name = label_name.lower().replace("_", "-")

        if name in {
            "upper-clothes",
            "coat",
            "dress",
            "scarf"
        }:
            garment_labels.add(int(label_id))

    if not garment_labels:
        raise ValueError("No supported garment labels found in the model.")

    mask = np.isin(
        segmentation,
        list(garment_labels)
    ).astype(np.uint8) * 255

    if not np.any(mask):
        raise ValueError(
            "No clothing detected. Please try a clearer product image."
        )

    alpha = Image.fromarray(mask, mode="L")

    # Smooth the garment boundary.
    alpha = alpha.filter(
        ImageFilter.GaussianBlur(radius=1.2)
    )

    rgba = original.convert("RGBA")
    rgba.putalpha(alpha)

    # Crop transparent background around the garment.
    bbox = alpha.getbbox()

    if bbox is None:
        raise ValueError("Could not isolate the garment.")

    garment = rgba.crop(bbox)

    output = io.BytesIO()

    garment.save(
        output,
        format="PNG",
        optimize=True
    )

    return output.getvalue()