from fastapi import APIRouter, HTTPException

from app import config
from app.schemas import AnalyzeIssueRequest, AnalyzeIssueResponse
from app.services.issue_analyzer import analyze_issue

router = APIRouter(prefix="/api/v1", tags=["SmartMesh AI"])


@router.get("/health")
def health():
    return {
        "status": "ok",
        "service": config.NAME,
        "provider": config.PROVIDER,
        "textProvider": "groq",
        "visionProvider": "groq",
        "groqConfigured": bool(config.GROQ_API_KEY),
    }


@router.post("/analyze/issue", response_model=AnalyzeIssueResponse)
def analyze_issue_endpoint(payload: AnalyzeIssueRequest):
    result = analyze_issue(payload)

    if not result:
        raise HTTPException(
            status_code=503,
            detail="SmartMesh AI analizi şu an yapılamıyor. Groq anahtarını ve servisin çalıştığını kontrol edin.",
        )

    return result
