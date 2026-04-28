from __future__ import annotations

import json
import math
from typing import Any

from fastapi import HTTPException

from app.schemas.intelligence import (
    CareerPathResponse,
    CareerStep,
    CompareResponse,
    CoverLetterResponse,
    ResumeJobMatchResponse,
    RewriteResponse,
)
from app.services.chains import (
    CAREER_SYSTEM_PROMPT,
    CAREER_USER_TEMPLATE,
    COMPARE_SYSTEM_PROMPT,
    COMPARE_USER_TEMPLATE,
    COVER_SYSTEM_PROMPT,
    COVER_USER_TEMPLATE,
    MATCH_SYSTEM_PROMPT,
    MATCH_USER_TEMPLATE,
    REWRITE_SYSTEM_PROMPT,
    REWRITE_USER_TEMPLATE,
    invoke_json_chain,
    invoke_text_chain,
)
from app.services.insights_service import generate_resume_insights
from app.services.session_store import get_session_store
from app.services.vector_store import format_documents, retrieve_relevant_chunks, retrieve_relevant_chunks_with_scores


def _bounded_score(value: Any) -> int:
    try:
        return max(0, min(100, int(float(value))))
    except Exception:
        return 0


def _semantic_score(scores: list[float]) -> int:
    if not scores:
        return 0
    mean_distance = sum(float(score) for score in scores) / len(scores)
    # FAISS L2 distances are unbounded and lower is better. This monotonic conversion is an estimate
    # that gives the LLM a calibrated starting point without pretending it is a ground-truth ATS score.
    return max(0, min(100, int(100 / (1 + math.sqrt(max(mean_distance, 0))))))


async def match_resume_to_job(session_id: str, job_description: str) -> ResumeJobMatchResponse:
    metadata = get_session_store().require_ready(session_id)
    docs_scores = retrieve_relevant_chunks_with_scores(metadata, job_description, k=8)
    docs = [doc for doc, _score in docs_scores]
    initial_score = _semantic_score([score for _doc, score in docs_scores])
    raw = await invoke_json_chain(
        MATCH_SYSTEM_PROMPT,
        MATCH_USER_TEMPLATE,
        {
            "job_description": job_description,
            "matched_chunks": format_documents(docs),
            "semantic_score": initial_score,
        },
        max_tokens=1200,
    )
    return ResumeJobMatchResponse(
        session_id=session_id,
        match_score=_bounded_score(raw.get("match_score", initial_score)),
        matching_keywords=[str(x) for x in raw.get("matching_keywords", [])][:30],
        missing_keywords=[str(x) for x in raw.get("missing_keywords", [])][:30],
        summary_rewrite_suggestion=str(raw.get("summary_rewrite_suggestion") or ""),
    )


async def rewrite_resume_text(session_id: str, text: str) -> RewriteResponse:
    metadata = get_session_store().require_ready(session_id)
    context_docs = retrieve_relevant_chunks(metadata, text, k=4)
    raw = await invoke_json_chain(
        REWRITE_SYSTEM_PROMPT,
        REWRITE_USER_TEMPLATE,
        {"context": format_documents(context_docs), "text": text},
        max_tokens=900,
    )
    alternatives = [str(item).strip() for item in raw.get("alternatives", []) if str(item).strip()]
    return RewriteResponse(alternatives=alternatives[:3])


async def generate_career_path(session_id: str) -> CareerPathResponse:
    metadata = get_session_store().require_ready(session_id)
    insights = await generate_resume_insights(session_id)
    raw = await invoke_json_chain(
        CAREER_SYSTEM_PROMPT,
        CAREER_USER_TEMPLATE,
        {
            "insights": insights.model_dump_json(indent=2),
            "resume_excerpt": metadata.resume_text[:5000],
        },
        max_tokens=1300,
    )
    steps = []
    for index, item in enumerate(raw.get("roadmap", []), start=1):
        if isinstance(item, dict):
            item.setdefault("step", index)
            steps.append(CareerStep(**item))
    return CareerPathResponse(session_id=session_id, roadmap=steps[:3])


async def compare_resumes(session_ids: list[str]) -> CompareResponse:
    if len(set(session_ids)) != len(session_ids):
        raise HTTPException(status_code=400, detail="Session IDs must be unique")
    packages = []
    store = get_session_store()
    for session_id in session_ids:
        metadata = store.require_ready(session_id)
        insights = await generate_resume_insights(session_id)
        packages.append(
            {
                "session_id": session_id,
                "filename": metadata.original_filename,
                "insights": insights.model_dump(mode="json"),
                "resume_excerpt": metadata.resume_text[:3500],
            }
        )
    raw = await invoke_json_chain(
        COMPARE_SYSTEM_PROMPT,
        COMPARE_USER_TEMPLATE,
        {"packages": json.dumps(packages, indent=2)},
        max_tokens=1500,
    )
    return CompareResponse(
        compared_session_ids=session_ids,
        winner_by_category=raw.get("winner_by_category") or {},
        side_by_side=raw.get("side_by_side") or [],
        recommendation=str(raw.get("recommendation") or ""),
    )


async def generate_cover_letter(session_id: str, job_title: str, company_name: str) -> CoverLetterResponse:
    metadata = get_session_store().require_ready(session_id)
    query = f"{job_title} {company_name} cover letter fit"
    docs = retrieve_relevant_chunks(metadata, query, k=8)
    cover_letter = await invoke_text_chain(
        COVER_SYSTEM_PROMPT,
        COVER_USER_TEMPLATE,
        {"context": format_documents(docs), "job_title": job_title, "company_name": company_name},
        max_tokens=1100,
    )
    return CoverLetterResponse(session_id=session_id, cover_letter=cover_letter)
