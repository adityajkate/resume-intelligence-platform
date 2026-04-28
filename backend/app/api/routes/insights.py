from fastapi import APIRouter, HTTPException, Request

from app.core.limits import limiter
from app.schemas.insights import InsightRequest, ResumeInsights
from app.services.insights_service import generate_resume_insights, get_cached_insights

router = APIRouter(prefix="/insights", tags=["insights"])


@router.post("/analyze", response_model=ResumeInsights)
@limiter.limit("10/minute")
async def analyze_resume(request: Request, payload: InsightRequest) -> ResumeInsights:
    return await generate_resume_insights(payload.session_id, payload.force_refresh)


@router.get("/{session_id}", response_model=ResumeInsights)
async def read_cached_insights(session_id: str) -> ResumeInsights:
    cached = get_cached_insights(session_id)
    if not cached:
        raise HTTPException(status_code=404, detail="Insights have not been generated for this session")
    return cached
