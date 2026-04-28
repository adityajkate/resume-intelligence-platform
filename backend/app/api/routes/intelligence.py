from fastapi import APIRouter, Request

from app.core.limits import limiter
from app.schemas.intelligence import (
    CareerPathRequest,
    CareerPathResponse,
    CompareRequest,
    CompareResponse,
    CoverLetterRequest,
    CoverLetterResponse,
    ResumeJobMatchRequest,
    ResumeJobMatchResponse,
    RewriteRequest,
    RewriteResponse,
)
from app.services.intelligence_service import (
    compare_resumes,
    generate_career_path,
    generate_cover_letter,
    match_resume_to_job,
    rewrite_resume_text,
)

router = APIRouter(prefix="/intelligence", tags=["intelligence"])


@router.post("/match", response_model=ResumeJobMatchResponse)
@limiter.limit("10/minute")
async def match(request: Request, payload: ResumeJobMatchRequest) -> ResumeJobMatchResponse:
    return await match_resume_to_job(payload.session_id, payload.job_description)


@router.post("/rewrite", response_model=RewriteResponse)
@limiter.limit("10/minute")
async def rewrite(request: Request, payload: RewriteRequest) -> RewriteResponse:
    return await rewrite_resume_text(payload.session_id, payload.text)


@router.post("/career-path", response_model=CareerPathResponse)
@limiter.limit("10/minute")
async def career_path(request: Request, payload: CareerPathRequest) -> CareerPathResponse:
    return await generate_career_path(payload.session_id)


@router.post("/compare", response_model=CompareResponse)
@limiter.limit("10/minute")
async def compare(request: Request, payload: CompareRequest) -> CompareResponse:
    return await compare_resumes(payload.session_ids)


@router.post("/cover-letter", response_model=CoverLetterResponse)
@limiter.limit("10/minute")
async def cover_letter(request: Request, payload: CoverLetterRequest) -> CoverLetterResponse:
    return await generate_cover_letter(payload.session_id, payload.job_title, payload.company_name)
