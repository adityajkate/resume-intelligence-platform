from typing import Any

from pydantic import BaseModel, Field


class InsightRequest(BaseModel):
    session_id: str
    force_refresh: bool = False


class SkillSet(BaseModel):
    technical: list[str] = Field(default_factory=list)
    soft: list[str] = Field(default_factory=list)


class EducationItem(BaseModel):
    degree: str = ""
    institution: str = ""
    year: str = ""
    details: str = ""


class ResumeInsights(BaseModel):
    session_id: str
    professional_summary: str = ""
    categorized_skills: SkillSet = Field(default_factory=SkillSet)
    inferred_experience_level: str = ""
    top_roles_fit: list[str] = Field(default_factory=list)
    ats_compatibility_score: int = 0
    ats_feedback: list[str] = Field(default_factory=list)
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    improvement_suggestions: list[str] = Field(default_factory=list)
    education_details: list[EducationItem] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    missing_keywords: list[str] = Field(default_factory=list)
    overall_rating: str = ""
    raw: dict[str, Any] = Field(default_factory=dict)
