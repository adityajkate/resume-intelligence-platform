from __future__ import annotations

import logging
from typing import Any

import httpx

from app.core.config import get_settings
from app.schemas.jobs import JobResult, JobSearchRequest, JobSearchResponse, JobType
from app.services.insights_service import generate_resume_insights

logger = logging.getLogger(__name__)


def _job_type_query(job_type: JobType) -> str:
    return {
        JobType.REMOTE: "remote",
        JobType.ONSITE: "onsite",
        JobType.HYBRID: "hybrid",
        JobType.INTERNSHIP: "internship",
        JobType.PARTTIME: "part time",
        JobType.FULLTIME: "full time",
    }[job_type]


async def search_jobs(payload: JobSearchRequest) -> JobSearchResponse:
    settings = get_settings()
    fallback_used = False

    if settings.jsearch_rapidapi_key:
        try:
            result = await _search_jsearch(payload)
            if result.jobs:
                return result
        except Exception:
            fallback_used = True
            logger.exception("JSearch failed; falling back to Adzuna")
    else:
        fallback_used = True

    result = await _search_adzuna(payload)
    result.fallback_used = fallback_used
    return result


async def suggested_jobs(session_id: str, location: str = "United States", page: int = 1, limit: int = 10) -> JobSearchResponse:
    insights = await generate_resume_insights(session_id)
    query = insights.top_roles_fit[0] if insights.top_roles_fit else "software engineer"
    return await search_jobs(JobSearchRequest(query=query, location=location, job_type=JobType.REMOTE, page=page, limit=limit))


async def _search_jsearch(payload: JobSearchRequest) -> JobSearchResponse:
    settings = get_settings()
    query = f"{payload.query} {_job_type_query(payload.job_type)} jobs in {payload.location}"
    params: dict[str, Any] = {"query": query, "page": payload.page, "num_pages": 1}
    if payload.job_type == JobType.REMOTE:
        params["remote_jobs_only"] = "true"
    headers = {
        "X-RapidAPI-Key": settings.jsearch_rapidapi_key,
        "X-RapidAPI-Host": settings.jsearch_rapidapi_host,
    }
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"https://{settings.jsearch_rapidapi_host}/search", params=params, headers=headers)
        response.raise_for_status()
    data = response.json().get("data") or []
    jobs = [_map_jsearch_job(item) for item in data[: payload.limit]]
    return JobSearchResponse(provider="jsearch", fallback_used=False, page=payload.page, limit=payload.limit, total_estimate=None, jobs=jobs)


def _map_jsearch_job(item: dict[str, Any]) -> JobResult:
    city = item.get("job_city") or ""
    state = item.get("job_state") or ""
    country = item.get("job_country") or ""
    location = ", ".join(part for part in [city, state, country] if part) or item.get("job_location") or "Not specified"
    return JobResult(
        title=item.get("job_title") or "Untitled role",
        company=item.get("employer_name") or "Unknown company",
        location=location,
        job_type=item.get("job_employment_type") or "",
        source="JSearch",
        apply_url=item.get("job_apply_link") or item.get("job_google_link") or "",
        description=(item.get("job_description") or "")[:1200],
        posted_at=str(item.get("job_posted_at_datetime_utc") or item.get("job_posted_at_timestamp") or ""),
        salary=_salary_from_jsearch(item),
    )


def _salary_from_jsearch(item: dict[str, Any]) -> str:
    min_salary = item.get("job_min_salary")
    max_salary = item.get("job_max_salary")
    currency = item.get("job_salary_currency") or ""
    if min_salary and max_salary:
        return f"{currency} {min_salary} - {max_salary}".strip()
    return ""


async def _search_adzuna(payload: JobSearchRequest) -> JobSearchResponse:
    settings = get_settings()
    if not settings.adzuna_app_id or not settings.adzuna_app_key:
        return JobSearchResponse(provider="none", fallback_used=True, page=payload.page, limit=payload.limit, jobs=[])

    what = payload.query
    if payload.job_type in {JobType.REMOTE, JobType.HYBRID, JobType.INTERNSHIP}:
        what = f"{payload.query} {_job_type_query(payload.job_type)}"

    params: dict[str, Any] = {
        "app_id": settings.adzuna_app_id,
        "app_key": settings.adzuna_app_key,
        "what": what,
        "where": payload.location,
        "results_per_page": payload.limit,
        "content-type": "application/json",
    }
    if payload.job_type == JobType.FULLTIME:
        params["full_time"] = 1
    if payload.job_type == JobType.PARTTIME:
        params["part_time"] = 1

    url = f"https://api.adzuna.com/v1/api/jobs/{settings.adzuna_country}/search/{payload.page}"
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(url, params=params)
        response.raise_for_status()
    body = response.json()
    jobs = [_map_adzuna_job(item) for item in body.get("results", [])]
    return JobSearchResponse(
        provider="adzuna",
        fallback_used=True,
        page=payload.page,
        limit=payload.limit,
        total_estimate=body.get("count"),
        jobs=jobs,
    )


def _map_adzuna_job(item: dict[str, Any]) -> JobResult:
    location_obj = item.get("location") or {}
    area = location_obj.get("area") or []
    salary = ""
    if item.get("salary_min") and item.get("salary_max"):
        salary = f"{int(item['salary_min'])} - {int(item['salary_max'])}"
    return JobResult(
        title=item.get("title") or "Untitled role",
        company=(item.get("company") or {}).get("display_name") or "Unknown company",
        location=", ".join(area) or location_obj.get("display_name") or "Not specified",
        job_type=item.get("contract_time") or item.get("contract_type") or "",
        source="Adzuna",
        apply_url=item.get("redirect_url") or "",
        description=(item.get("description") or "")[:1200],
        posted_at=str(item.get("created") or ""),
        salary=salary,
    )
