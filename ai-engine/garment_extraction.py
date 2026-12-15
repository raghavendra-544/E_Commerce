
import os
from functools import lru_cache

from PIL import Image, ImageFilter


# ==========================================
# CONFIGURATION
# ==========================================

MODEL_NAME = "mattmdjaga/segformer_b2_clothes"

INPUT_DIR = "test_images"
OUTPUT_DIR = "tryon_output"


# ==========================================
# GARMENT LABELS
# ==========================================

UPPER_LABELS = {
    "upper-clothes",
    "upper clothes",
    "dress",
    "coat",
    "scarf"
}

FULL_LABELS = UPPER_LABELS | {
    "pants",
    "skirt"
}


def normalize_label(label):
    return label.lower().replace("_", "-").strip()


# ==========================================
# LAZY MODEL LOADING
# ==========================================

@lru_cache(maxsize=1)
def load_segmentation_model():

    import torch

    from transformers import (
        SegformerImageProcessor,
        SegformerForSemanticSegmentation
    )

    device = torch.device(
        "cuda" if torch.cuda.is_available() else "cpu"
    )

    print("Loading garment segmentation model...")
    print("Device:", device)

    processor = SegformerImageProcessor.from_pretrained(
        MODEL_NAME
    )

    model = SegformerForSemanticSegmentation.from_pretrained(
        MODEL_NAME
    )

    model.to(device)
    model.eval()

    print("Garment segmentation model loaded successfully.")

    return processor, model, device


# ==========================================
# CORE GARMENT EXTRACTION
# ==========================================

def extract_garment_from_image(
    image,
    garment_type="upper"
):

    if not isinstance(image, Image.Image):
        raise ValueError("Input must be a valid PIL image.")

    import numpy as np
    import torch

    processor, model, device = load_segmentation_model()

    print("\nExtracting garment from uploaded image...")

    image = image.convert("RGB")

    width, height = image.size

    # Prepare image for SegFormer.
    inputs = processor(
        images=image,
        return_tensors="pt"
    )

    inputs = {
        key: value.to(device)
        for key, value in inputs.items()
    }

    # Run segmentation.
    with torch.inference_mode():

        outputs = model(**inputs)

    segmentation = processor.post_process_semantic_segmentation(
        outputs,
        target_sizes=[(height, width)]
    )[0]

    segmentation = segmentation.cpu().numpy()

    # Select garment categories.
    labels = model.config.id2label

    if garment_type == "full":
        selected_labels = FULL_LABELS
    else:
        selected_labels = UPPER_LABELS

    selected_ids = [
        int(class_id)
        for class_id, label in labels.items()
        if normalize_label(label) in selected_labels
    ]

    if not selected_ids:
        raise RuntimeError(
            f"No matching garment classes found: {labels}"
        )

    # Generate binary segmentation mask.
    mask = np.isin(
        segmentation,
        selected_ids
    )

    if not np.any(mask):
        raise RuntimeError(
            "No garment detected in the uploaded image."
        )

    # Convert mask into alpha channel.
    alpha = Image.fromarray(
        (mask.astype(np.uint8) * 255),
        mode="L"
    )

    # Smooth garment edges.
    alpha = alpha.filter(
        ImageFilter.GaussianBlur(radius=1.0)
    )

    # Preserve original clothing pixels.
    result = image.convert("RGBA")

    result.putalpha(alpha)

    # Remove transparent margins.
    bbox = alpha.getbbox()

    if bbox is None:
        raise RuntimeError(
            "Could not identify garment boundaries."
        )

    result = result.crop(bbox)

    print("Garment extracted successfully.")
    print("Output dimensions:", result.size)

    return result


# ==========================================
# FILE-BASED EXTRACTION
# ==========================================

def extract_garment(
    image_path,
    output_path,
    garment_type="upper"
):

    print(f"\nProcessing: {image_path}")

    image = Image.open(image_path)

    result = extract_garment_from_image(
        image,
        garment_type
    )

    output_directory = os.path.dirname(output_path)

    if output_directory:
        os.makedirs(
            output_directory,
            exist_ok=True
        )

    result.save(
        output_path,
        format="PNG"
    )

    print("Saved:", output_path)
    print("Image dimensions:", result.size)

    return output_path


# ==========================================
# TEST IMAGE PROCESSING
# ==========================================

def main():

    os.makedirs(
        OUTPUT_DIR,
        exist_ok=True
    )

    if not os.path.exists(INPUT_DIR):
        print("Input directory does not exist.")
        return

    image_files = [
        file for file in os.listdir(INPUT_DIR)
        if file.lower().endswith(
            (".jpg", ".jpeg", ".png", ".webp")
        )
    ]

    if not image_files:
        print("No images found inside test_images.")
        return

    for filename in image_files:

        input_path = os.path.join(
            INPUT_DIR,
            filename
        )

        output_name = (
            os.path.splitext(filename)[0]
            + "_garment.png"
        )

        output_path = os.path.join(
            OUTPUT_DIR,
            output_name
        )

        try:

            extract_garment(
                input_path,
                output_path,
                garment_type="upper"
            )

        except Exception as error:

            print("Failed:", filename)
            print("Reason:", error)


if __name__ == "__main__":
    main()
