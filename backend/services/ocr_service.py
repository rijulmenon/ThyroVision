import base64
import io
import os
from typing import Optional

try:
    import pytesseract
    from PIL import Image
    TESSERACT_AVAILABLE = True
except ImportError:
    TESSERACT_AVAILABLE = False

try:
    import fitz  # PyMuPDF
    PYMUPDF_AVAILABLE = True
except ImportError:
    PYMUPDF_AVAILABLE = False

# Groq Llama 4 Scout base64 limit: 4MB decoded → ~3MB raw image
MAX_IMAGE_BYTES = 3 * 1024 * 1024  # 3MB to stay safely under limit


def _resize_image_if_needed(image_bytes: bytes, max_bytes: int = MAX_IMAGE_BYTES) -> bytes:
    """Resize image to stay under the base64 size limit while preserving readability."""
    if len(image_bytes) <= max_bytes:
        return image_bytes

    try:
        from PIL import Image as PILImage
        img = PILImage.open(io.BytesIO(image_bytes))

        # Convert to RGB if needed (removes alpha channel)
        if img.mode in ("RGBA", "P", "LA"):
            img = img.convert("RGB")

        # Iteratively reduce quality/size until under limit
        quality = 85
        scale = 1.0
        while quality >= 40:
            buf = io.BytesIO()
            w, h = img.size
            resized = img.resize((int(w * scale), int(h * scale)), PILImage.LANCZOS)
            resized.save(buf, format="JPEG", quality=quality, optimize=True)
            result = buf.getvalue()
            if len(result) <= max_bytes:
                return result
            quality -= 15
            if quality < 40:
                scale *= 0.8
                quality = 70

        # Last resort: aggressive resize
        buf = io.BytesIO()
        img.resize((1200, int(1200 * img.height / img.width)), PILImage.LANCZOS).save(
            buf, format="JPEG", quality=50
        )
        return buf.getvalue()
    except Exception:
        # If PIL not available or fails, return original and let the API handle it
        return image_bytes


def pdf_to_images_base64(pdf_bytes: bytes) -> list[str]:
    """Convert PDF pages to base64-encoded JPEG images, resized to fit API limits."""
    if not PYMUPDF_AVAILABLE:
        raise RuntimeError(
            "PyMuPDF (fitz) is not installed. Install with: pip install PyMuPDF"
        )

    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    images = []
    for page in doc:
        pix = page.get_pixmap(dpi=150)  # 150 DPI is enough for OCR, keeps size down
        img_bytes = pix.tobytes("jpeg")
        img_bytes = _resize_image_if_needed(img_bytes)
        images.append(base64.b64encode(img_bytes).decode("utf-8"))
    doc.close()
    return images


def image_to_base64(image_bytes: bytes, content_type: str) -> tuple[str, str]:
    """Convert image bytes to base64 string, resizing if needed. Returns (b64, media_type)."""
    if content_type in ("image/jpg", "image/jpeg"):
        media_type = "image/jpeg"
    elif content_type == "image/png":
        media_type = "image/png"
    elif content_type == "image/gif":
        media_type = "image/gif"
    elif content_type == "image/webp":
        media_type = "image/webp"
    else:
        media_type = "image/jpeg"

    # Always convert to JPEG for resizing compatibility
    image_bytes = _resize_image_if_needed(image_bytes)
    if len(image_bytes) < MAX_IMAGE_BYTES:
        # If resizing happened, output is already JPEG
        pass

    b64 = base64.b64encode(image_bytes).decode("utf-8")
    # After resize, output is always JPEG
    final_media_type = "image/jpeg" if len(image_bytes) < MAX_IMAGE_BYTES else media_type
    return b64, final_media_type


def extract_text_with_tesseract(image_bytes: bytes) -> Optional[str]:
    """Use pytesseract to extract text from image bytes. Returns None if unavailable."""
    if not TESSERACT_AVAILABLE:
        return None
    try:
        image = Image.open(io.BytesIO(image_bytes))
        text = pytesseract.image_to_string(image)
        return text if text.strip() else None
    except Exception:
        return None
