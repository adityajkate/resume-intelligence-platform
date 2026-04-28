from __future__ import annotations

import logging
from typing import Any

from app.schemas.insights import EducationItem, ResumeInsights, SkillSet
from app.services.chains import INSIGHTS_SYSTEM_PROMPT, INSIGHTS_USER_TEMPLATE, invoke_json_chain
from app.services.session_store import get_session_store

logger = logging.getLogger(__name__)


def _as_list(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if isinstance(value, str):
        return [value.strip()] if value.strip() else []
    return [str(value)]


def _score(value: Any) -> int:
    try:
        val = float(value)
        if 0 < val <= 1.0:
            val *= 100
        return max(0, min(100, int(val)))
    except Exception:
        return 0


def normalize_insights(session_id: str, raw: dict[str, Any]) -> ResumeInsights:
    categorized = raw.get("categorized_skills") or {}
    education_items = []
    for item in raw.get("education_details") or []:
        if isinstance(item, dict):
            education_items.append(EducationItem(**{k: str(v or "") for k, v in item.items()}))
        elif item:
            education_items.append(EducationItem(details=str(item)))

    return ResumeInsights(
        session_id=session_id,
        professional_summary=str(raw.get("professional_summary") or ""),
        categorized_skills=SkillSet(
            technical=_as_list(categorized.get("technical") if isinstance(categorized, dict) else []),
            soft=_as_list(categorized.get("soft") if isinstance(categorized, dict) else []),
        ),
        inferred_experience_level=str(raw.get("inferred_experience_level") or "unknown"),
        top_roles_fit=_as_list(raw.get("top_roles_fit"))[:8],
        ats_compatibility_score=_score(raw.get("ats_compatibility_score")),
        ats_feedback=_as_list(raw.get("ats_feedback")),
        strengths=_as_list(raw.get("strengths")),
        weaknesses=_as_list(raw.get("weaknesses")),
        improvement_suggestions=_as_list(raw.get("improvement_suggestions")),
        education_details=education_items,
        certifications=_as_list(raw.get("certifications")),
        missing_keywords=_as_list(raw.get("missing_keywords")),
        overall_rating=str(raw.get("overall_rating") or ""),
        raw=raw,
    )


async def generate_resume_insights(session_id: str, force_refresh: bool = False) -> ResumeInsights:
    store = get_session_store()
    metadata = store.require_ready(session_id)
    if metadata.insight_data and not force_refresh:
        return normalize_insights(session_id, metadata.insight_data)

    raw = await invoke_json_chain(
        INSIGHTS_SYSTEM_PROMPT,
        INSIGHTS_USER_TEMPLATE,
        {"resume_text": metadata.resume_text},
        max_tokens=2200,
    )
    insights = normalize_insights(session_id, raw)
    metadata.insight_data = insights.model_dump(mode="json", exclude={"session_id", "raw"}) | {"raw": raw}
    store.save(metadata)
    logger.info("Generated resume insights", extra={"session_id": session_id})
    return insights


def get_cached_insights(session_id: str) -> ResumeInsights | None:
    metadata = get_session_store().require_ready(session_id)
    if not metadata.insight_data:
        return None
    return normalize_insights(session_id, metadata.insight_data)
