from app.providers.groq_provider import analyze_issue_with_groq
from app.schemas import AnalyzeIssueRequest, AnalyzeIssueResponse


def analyze_issue(payload: AnalyzeIssueRequest) -> AnalyzeIssueResponse | None:
    categories = [category.model_dump() for category in payload.categories]

    result = analyze_issue_with_groq(
        title=payload.title,
        description=payload.description,
        adress_text=payload.adressText,
        categories=categories,
        image_base64=payload.imageBase64,
        image_mime_type=payload.imageMimeType,
    )

    if not result:
        return None

    return AnalyzeIssueResponse(**result)
