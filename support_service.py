from __future__ import annotations


EVIDENCE_CHECKLIST = [
    {
        "id": "original",
        "title": "Keep the original image",
        "detail": "Save a copy without editing, cropping, or adding marks to it.",
    },
    {
        "id": "screenshot",
        "title": "Take a screenshot of the post",
        "detail": "Include the account name, date, caption, and any visible comments when relevant.",
    },
    {
        "id": "link",
        "title": "Copy the link and date",
        "detail": "Record where you saw the image and when you accessed it.",
    },
    {
        "id": "context",
        "title": "Write down the context",
        "detail": "Briefly note why the image concerns you without making assumptions about who created it.",
    },
    {
        "id": "privacy",
        "title": "Avoid sharing it further",
        "detail": "Sharing may spread harmful content. Keep evidence only for your own review or report.",
    },
]


def get_evidence_checklist() -> dict:
    """Return the fixed, editable evidence checklist."""
    return {
        "title": "Evidence Checklist",
        "intro": "Save the important details calmly before you decide what to do next.",
        "items": EVIDENCE_CHECKLIST,
        "note": "Clarivy does not save your checklist. You can tick items locally in your browser.",
    }


def create_support_kit(file_name: str, review_level: str, review_score: int) -> dict:
    """Create a factual report template using the current Clarivy review."""
    safe_file_name = (file_name or "the uploaded image").strip()[:140]
    safe_level = (review_level or "a technical review").strip()[:120]
    safe_score = max(0, min(int(review_score or 0), 100))

    message_template = f"""Hello,

I am requesting a review of an image I found on your platform or service.

Image file: {safe_file_name}
Clarivy screen result: {safe_level}
Technical review score: {safe_score}/100

I understand that this screen is not a final forensic decision. I am sharing this report because I would like the image and its context to be reviewed according to your policies.

Evidence I can provide:
- Original file or a saved copy
- Screenshot of the post or message
- Link, date, and account/context information

Thank you for reviewing this request."""

    return {
        "title": "Your Support Kit",
        "summary": "Use these steps only if you feel they are useful. You are in control of what you share and when.",
        "report_template": message_template,
        "next_steps": [
            "Complete the evidence checklist before reporting.",
            "Keep the original image and the surrounding context together.",
            "Use the editable message as a starting point; add only factual details you are comfortable sharing.",
            "If you feel unsafe or pressured, pause and speak with a trusted person or appropriate local support service.",
        ],
        "disclaimer": "Clarivy provides educational guidance and does not make a final determination about any image or person.",
    }
