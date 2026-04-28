from fastapi import APIRouter, Request

from app.core.limits import limiter
from app.schemas.jobs import JobSearchRequest, JobSearchResponse
from app.services.jobs_service import search_jobs, suggested_jobs

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("/search", response_model=JobSearchResponse)
async def search(payload: JobSearchRequest) -> JobSearchResponse:
    return await search_jobs(payload)


@router.post("/suggested/{session_id}", response_model=JobSearchResponse)
@limiter.limit("10/minute")
async def suggested(request: Request, session_id: str, location: str = "United States", page: int = 1, limit: int = 10) -> JobSearchResponse:
    return await suggested_jobs(session_id, location=location, page=page, limit=limit)
