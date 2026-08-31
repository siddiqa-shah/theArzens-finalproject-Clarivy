from __future__ import annotations

import logging
import os
from io import BytesIO
from threading import Lock
from typing import Any

from PIL import Image, ImageOps, UnidentifiedImageError

LOGGER = logging.getLogger(__name__)
MODEL_ID = "capcheck/ai-image-detection"
MODEL_DISPLAY_NAME = "CapCheck AI Image Detection"
AI_CUTOFF = float(os.getenv("CLARIVY_AI_CUTOFF", "0.80"))
INCONCLUSIVE_FLOOR = float(os.getenv("CLARIVY_INCONCLUSIVE_FLOOR", "0.45"))

_processor = None
_model = None
_torch = None
_model_lock = Lock()


def _unavailable(reason: str, code: str = "model_unavailable") -> dict[str, Any]:
    return {
        "status": "unavailable",
        "title": "Model estimate unavailable",
        "badge": "OPTIONAL LOCAL MODEL CHECK",
        "classification": "not_available",
        "summary": "The technical review is complete, but the local AI model could not run.",
        "detail": reason,
        "model_name": MODEL_DISPLAY_NAME,
        "model_id": MODEL_ID,
        "artificial_confidence": None,
        "human_confidence": None,
        "error_code": code,
        "limitations": [
            "This is a local classifier trained on the CIFAKE dataset and may be weaker on modern generators or heavily compressed images.",
            "A missing model result is not evidence that an image is human-made or AI-generated.",
        ],
        "attribution": "Model: capcheck/ai-image-detection, Apache-2.0. Used locally for this educational project.",
    }


def _load_model():
    global _processor, _model, _torch
    if _processor is not None and _model is not None and _torch is not None:
        return _processor, _model, _torch

    with _model_lock:
        if _processor is not None and _model is not None and _torch is not None:
            return _processor, _model, _torch
        try:
            import torch
            from transformers import AutoImageProcessor, AutoModelForImageClassification

            processor = AutoImageProcessor.from_pretrained(MODEL_ID)
            model = AutoModelForImageClassification.from_pretrained(MODEL_ID)
            model.eval()
        except ImportError as error:
            raise RuntimeError(
                "Install torch, transformers, and safetensors, then restart the server."
            ) from error
        except Exception as error:
            raise RuntimeError("The local CapCheck model could not be downloaded or loaded.") from error

        id2label = {int(k): str(v).strip().lower() for k, v in model.config.id2label.items()}
        if set(id2label.values()) != {"real", "fake"}:
            raise RuntimeError(f"Unexpected CapCheck labels: {id2label}")

        _processor, _model, _torch = processor, model, torch
        return _processor, _model, _torch


def _prepare_image(file_bytes: bytes) -> tuple[Image.Image, list[str]]:
    try:
        image = Image.open(BytesIO(file_bytes))
        notes: list[str] = []
        image = ImageOps.exif_transpose(image)
        if image.mode in {"RGBA", "LA"} or "transparency" in image.info:
            rgba = image.convert("RGBA")
            background = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
            image = Image.alpha_composite(background, rgba).convert("RGB")
            notes.append("transparent pixels composited onto white")
        else:
            image = image.convert("RGB")
        return image, notes
    except (UnidentifiedImageError, OSError, SyntaxError) as error:
        raise ValueError("The local model could not read this image.") from error


def _result(fake: float, real: float, notes: list[str], mapping: dict[int, str]) -> dict[str, Any]:
    # Keep both model scores inside the valid 0–1 range.
    fake = max(0.0, min(1.0, float(fake)))
    real = max(0.0, min(1.0, float(real)))

    # Normalize the two-class result so the displayed percentages add to 100.
    total = fake + real
    if total <= 0:
        fake = 0.5
        real = 0.5
    else:
        fake = fake / total
        real = 1.0 - fake

    fake_percent = round(fake * 100)
    real_percent = 100 - fake_percent

    if fake >= AI_CUTOFF:
        classification = "possible_ai_generated"
        title = "Possible AI-generated signals"
        summary = "The local CapCheck model exceeded the configured fake-image cutoff. This is not proof."
    elif fake >= INCONCLUSIVE_FLOOR:
        classification = "inconclusive"
        title = "Model estimate is inconclusive"
        summary = "The local model score is uncertain. The image origin cannot be determined from this result."
    else:
        classification = "no_strong_ai_signal"
        title = "No strong AI signal from this model"
        summary = "This local model leaned toward its real label, but that does not prove human authorship."

    detail = (
        f"Model score: fake {fake_percent}% · real {real_percent}%. "
        f"Decision cutoff: {round(AI_CUTOFF * 100)}%; validate this cutoff using labeled project images."
    )
    if notes:
        detail += " Input handling: " + "; ".join(notes) + "."

    return {
        "status": "ready",
        "title": title,
        "badge": "OPTIONAL LOCAL MODEL CHECK",
        "classification": classification,
        "summary": summary,
        "detail": detail,
        "model_name": MODEL_DISPLAY_NAME,
        "model_id": MODEL_ID,
        "artificial_confidence": fake_percent,
        "human_confidence": real_percent,
        "raw_artificial_score": round(fake, 6),
        "cutoff_used": round(AI_CUTOFF, 3),
        "label_mapping": {str(k): v for k, v in mapping.items()},
        "limitations": [
            "The model card describes CIFAKE training and warns that performance may be reduced for newer generators, heavy compression, and images outside its training distribution.",
            "The displayed score is a model confidence, not a calibrated forensic probability.",
            "Metadata, Android origin, brightness, dimensions, and compression cannot prove human or AI authorship.",
        ],
        "attribution": "Model: capcheck/ai-image-detection, Apache-2.0. Used locally for this educational project.",
    }


def analyse_ai_model_estimate(file_bytes: bytes) -> dict[str, Any]:
    try:
        image, notes = _prepare_image(file_bytes)
        processor, model, torch = _load_model()
        inputs = processor(images=image, return_tensors="pt")
        with torch.inference_mode():
            logits = model(**inputs).logits[0]
            probabilities = torch.softmax(logits, dim=-1).tolist()
        mapping = {int(k): str(v).strip().lower() for k, v in model.config.id2label.items()}
        scores = {mapping[index]: float(probabilities[index]) for index in mapping}
        return _result(scores["fake"], scores["real"], notes, mapping)
    except ValueError as error:
        return _unavailable(str(error), "invalid_image")
    except Exception:
        LOGGER.exception("Clarivy CapCheck inference failed")
        return _unavailable(
            "The local model could not run. Check the package installation, model download, and server restart.",
            "inference_failed",
        )
