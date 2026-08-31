from __future__ import annotations

from io import BytesIO

from PIL import Image, ImageFilter, ImageOps, ImageStat, UnidentifiedImageError


def _format_size(size_in_bytes: int) -> str:
    if size_in_bytes < 1024:
        return f"{size_in_bytes} B"
    if size_in_bytes < 1024 * 1024:
        return f"{size_in_bytes / 1024:.1f} KB"
    return f"{size_in_bytes / (1024 * 1024):.1f} MB"


def _scaled_copy(image: Image.Image, maximum_side: int = 512) -> Image.Image:
    """Create a small copy for quick, local metric calculations."""
    copy = image.copy()
    copy.thumbnail((maximum_side, maximum_side))
    return copy


def _edge_strength(image: Image.Image) -> float:
    """Return a simple 0–100 edge strength measurement using Pillow only."""
    gray = ImageOps.grayscale(_scaled_copy(image))
    edges = gray.filter(ImageFilter.FIND_EDGES)
    return round(min(100, ImageStat.Stat(edges).mean[0]), 1)


def _colour_richness(image: Image.Image) -> int:
    """Estimate colour variety from a small RGB sample; not a quality verdict."""
    sample = image.convert("RGB").resize((96, 96))
    colours = sample.getcolors(maxcolors=96 * 96) or []
    return round(min(100, (len(colours) / 92.16) * 100))


def _review_level(score: int) -> tuple[str, str]:
    if score >= 45:
        return (
            "Technical quality needs a closer review",
            "Several quality or file-context limits may reduce the detail available for a basic visual review.",
        )
    if score >= 20:
        return (
            "Some technical review limits found",
            "Clarivy found a few quality or file-context limits worth noting before interpreting the image.",
        )
    return (
        "Technical quality is suitable for a basic review",
        "Clarivy found no major quality limit in this pre-screen. This does not determine whether an image is AI-generated or manipulated.",
    )


def analyse_image(file_name: str, content_type: str, file_bytes: bytes) -> dict:
    """Analyse a local image using explainable, deterministic measurements."""
    try:
        source = BytesIO(file_bytes)
        image = Image.open(source)
        image.verify()

        image = Image.open(BytesIO(file_bytes))
        image.load()
        image = image.convert("RGB")
    except (UnidentifiedImageError, OSError, SyntaxError) as error:
        raise ValueError("Clarivy could not read this as a valid image file.") from error

    width, height = image.size
    image_format = Image.open(BytesIO(file_bytes)).format or content_type.replace("image/", "").upper()
    file_size = len(file_bytes)
    pixel_count = max(width * height, 1)
    bytes_per_pixel = file_size / pixel_count
    aspect_ratio = round(width / max(height, 1), 2)

    gray = ImageOps.grayscale(_scaled_copy(image))
    gray_stats = ImageStat.Stat(gray)
    brightness = round(gray_stats.mean[0])
    contrast = round(gray_stats.stddev[0], 1)
    edge_strength = _edge_strength(image)
    colour_richness = _colour_richness(image)

    container = Image.open(BytesIO(file_bytes))
    metadata_found = bool(container.info) or len(container.getexif()) > 0

    review_score = 0
    limits: list[str] = []

    if min(width, height) < 720:
        review_score += 25
        limits.append("smaller dimensions")

    if edge_strength < 18:
        review_score += 25
        limits.append("low edge detail")

    if contrast < 28:
        review_score += 15
        limits.append("low contrast")

    if brightness < 48 or brightness > 210:
        review_score += 15
        limits.append("very dark or bright exposure")

    if bytes_per_pixel < 0.12:
        review_score += 20
        limits.append("high compression density")

    review_score = min(100, review_score)
    level, summary = _review_level(review_score)

    resolution_note = (
        "The dimensions are suitable for a basic visual review."
        if min(width, height) >= 720
        else "Smaller dimensions can hide fine details, so visual review should be cautious."
    )

    sharpness_note = (
        "Edge strength is within a normal range for this simple technical check."
        if edge_strength >= 18
        else "Lower edge strength may indicate blur, resizing, or compression that limits fine-detail review."
    )

    light_note = (
        "Brightness and contrast are within a usable range for a basic review."
        if 48 <= brightness <= 210 and contrast >= 28
        else "Lighting or contrast may hide some visual details."
    )

    compression_note = (
        "File density is within a normal range for its dimensions."
        if bytes_per_pixel >= 0.12
        else "The file is relatively small for its dimensions; compression may have removed detail."
    )

    metadata_note = (
        "Some technical metadata is present in the file."
        if metadata_found
        else "No extra metadata was found. This is neutral file context; it can occur after sharing, screenshots, social-media uploads, or re-saving an image."
    )

    signals = [
        {
            "title": "Visual quality check",
            "value": f"{width} × {height} px · edge strength {edge_strength}/100",
            "detail": f"{resolution_note} {sharpness_note}",
            "color": "rose",
        },
        {
            "title": "Light and colour check",
            "value": f"Brightness {brightness}/255 · contrast {contrast} · colour richness {colour_richness}/100",
            "detail": light_note,
            "color": "lavender",
        },
        {
            "title": "File context check",
            "value": f"{image_format} · {_format_size(file_size)} · metadata {'available' if metadata_found else 'not found'}",
            "detail": f"{compression_note} {metadata_note}",
            "color": "blue",
        },
    ]

    return {
        "status": "success",
        "file_name": file_name,
        "image_info": {
            "format": image_format,
            "width": width,
            "height": height,
            "aspect_ratio": aspect_ratio,
            "file_size": _format_size(file_size),
            "metadata_found": metadata_found,
            "metrics": {
                "brightness": brightness,
                "contrast": contrast,
                "edge_strength": edge_strength,
                "colour_richness": colour_richness,
                "bytes_per_pixel": round(bytes_per_pixel, 3),
            },
        },
    "screening": {
    "review_score": review_score,
    "technical_limitation_score": review_score,
     "technical_quality_score": 100 - review_score,
    "level": level,
    "summary": summary,
    "score_explanation": (
        "Technical limitation score: image-quality and file-context limits for a basic review. "
        "Technical quality score is its inverse. Neither score is an AI-generation probability."
    ),
    "technical_limits": limits,
    "limitation": (
        "Clarivy measures explainable file and image-quality signals. "
        "It does not prove whether an image is AI-generated or manipulated."
    ),
},
        "signals": signals,
        "support": {
            "title": "Support Kit",
            "message": "Save the original image, note the date and link, avoid re-sharing it, and use the evidence checklist if you need to report it.",
        },
    }
