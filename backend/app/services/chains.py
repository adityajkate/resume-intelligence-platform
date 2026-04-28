from __future__ import annotations

import json
import logging
import re
from typing import Any

from fastapi import HTTPException
from langchain_core.messages import SystemMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate

from app.services.llm import get_chat_model

logger = logging.getLogger(__name__)


def _json_instruction(schema: str) -> str:
    return (
        "Return only valid JSON. Do not wrap it in Markdown. Do not include comments. "
        "Use this exact schema and fill missing evidence with empty arrays or empty strings:\n"
        f"{schema}"
    )


def _extract_json(raw: str) -> dict[str, Any]:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?", "", cleaned, flags=re.IGNORECASE).strip()
    cleaned = re.sub(r"```$", "", cleaned).strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start >= 0 and end > start:
            try:
                return json.loads(cleaned[start : end + 1])
            except json.JSONDecodeError as exc:
                logger.warning("Could not parse extracted JSON: %s", exc)
        raise HTTPException(status_code=502, detail="Model returned invalid JSON")


async def invoke_json_chain(system_prompt: str, user_template: str, inputs: dict[str, Any], *, max_tokens: int | None = None) -> dict[str, Any]:
    prompt = ChatPromptTemplate.from_messages([SystemMessage(content=system_prompt), ("user", user_template)])
    chain = prompt | get_chat_model(max_tokens=max_tokens) | StrOutputParser()
    raw = await chain.ainvoke(inputs)
    return _extract_json(raw)


async def invoke_text_chain(system_prompt: str, user_template: str, inputs: dict[str, Any], *, max_tokens: int | None = None) -> str:
    prompt = ChatPromptTemplate.from_messages([SystemMessage(content=system_prompt), ("user", user_template)])
    chain = prompt | get_chat_model(max_tokens=max_tokens) | StrOutputParser()
    return (await chain.ainvoke(inputs)).strip()


INSIGHTS_SCHEMA = r"""
{
  "professional_summary": "string",
  "categorized_skills": {"technical": ["string"], "soft": ["string"]},
  "inferred_experience_level": "entry | junior | mid | senior | lead | executive | unknown",
  "top_roles_fit": ["string"],
  "ats_compatibility_score": "integer between 0 and 100",
  "ats_feedback": ["string"],
  "strengths": ["string"],
  "weaknesses": ["string"],
  "improvement_suggestions": ["string"],
  "education_details": [{"degree": "string", "institution": "string", "year": "string", "details": "string"}],
  "certifications": ["string"],
  "missing_keywords": ["string"],
  "overall_rating": "string"
}
"""

INSIGHTS_SYSTEM_PROMPT = _json_instruction(INSIGHTS_SCHEMA) + "\nYou are a senior technical recruiter and ATS optimization analyst. Be evidence-based and concise."
INSIGHTS_USER_TEMPLATE = "Analyze this resume thoroughly. Resume text:\n\n{resume_text}"

CHAT_SYSTEM_PROMPT = """
You are a resume intelligence assistant. Answer using the supplied resume context only when making claims about the candidate.
If context is insufficient, say what is missing. Be direct, useful, and specific.
"""
CHAT_USER_TEMPLATE = """
Resume context:
{context}

Conversation history:
{chat_history}

User question:
{question}
"""

MATCH_SCHEMA = r"""
{
  "match_score": 0,
  "matching_keywords": ["string"],
  "missing_keywords": ["string"],
  "summary_rewrite_suggestion": "string"
}
"""
MATCH_SYSTEM_PROMPT = _json_instruction(MATCH_SCHEMA) + "\nYou compare a resume to a job description. Scores must be 0-100 and defensible."
MATCH_USER_TEMPLATE = """
Job description:
{job_description}

Top semantically matched resume chunks from FAISS:
{matched_chunks}

Initial semantic similarity estimate: {semantic_score}/100

Return a final match score, matching keywords, missing JD-specific keywords, and a targeted resume summary rewrite suggestion.
"""

REWRITE_SCHEMA = r"""
{
  "alternatives": ["string"]
}
"""
REWRITE_SYSTEM_PROMPT = _json_instruction(REWRITE_SCHEMA) + "\nRewrite resume content to be high-impact, quantified, ATS-friendly, and truthful. Return 2 or 3 alternatives."
REWRITE_USER_TEMPLATE = """
Resume context:
{context}

Original bullet or section:
{text}
"""

CAREER_SCHEMA = r"""
{
  "roadmap": [
    {"step": 1, "target_role": "string", "timeline": "string", "skills_to_acquire": ["string"], "certifications": ["string"], "rationale": "string"}
  ]
}
"""
CAREER_SYSTEM_PROMPT = _json_instruction(CAREER_SCHEMA) + "\nGenerate exactly three career progression steps with realistic timelines."
CAREER_USER_TEMPLATE = """
Resume insights:
{insights}

Resume excerpt:
{resume_excerpt}
"""

COMPARE_SCHEMA = r"""
{
  "winner_by_category": {"ats": "session_id", "skills_breadth": "session_id", "clarity": "session_id", "overall_presentation": "session_id"},
  "side_by_side": [{"session_id": "string", "ats_score": 0, "skills_breadth": "string", "clarity": "string", "overall_presentation": "string", "notes": ["string"]}],
  "recommendation": "string"
}
"""
COMPARE_SYSTEM_PROMPT = _json_instruction(COMPARE_SCHEMA) + "\nCompare resumes fairly based on the provided extracted insights and excerpts."
COMPARE_USER_TEMPLATE = "Resume packages to compare:\n{packages}"

COVER_SYSTEM_PROMPT = """
You generate professional cover letters. Use the resume context, avoid exaggeration, and tailor the letter to the target role and company.
Return plain text only. Keep it under 420 words.
"""
COVER_USER_TEMPLATE = """
Resume context:
{context}

Target job title: {job_title}
Company: {company_name}
"""
