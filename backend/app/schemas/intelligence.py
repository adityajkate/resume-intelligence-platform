from pydantic import BaseModel, Field


class ResumeJobMatchRequest(BaseModel):
    session_id: str
    job_description: str


class ResumeJobMatchResponse(BaseModel):
    session_id: str
    match_score: int
    matching_keywords: list[str] = Field(default_factory=list)
    missing_keywords: list[str] = Field(default_factory=list)
    summary_rewrite_suggestion: str


class RewriteRequest(BaseModel):
    session_id: str
    text: str


class RewriteResponse(BaseModel):
    alternatives: list[str]


class CareerPathRequest(BaseModel):
    session_id: str


class CareerStep(BaseModel):
    step: int
    target_role: str
    timeline: str
    skills_to_acquire: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    rationale: str = ""


class CareerPathResponse(BaseModel):
    session_id: str
    roadmap: list[CareerStep]


class CompareRequest(BaseModel):
    session_ids: list[str] = Field(min_length=2, max_length=3)


class CompareResponse(BaseModel):
    compared_session_ids: list[str]
    winner_by_category: dict[str, str]
    side_by_side: list[dict]
    recommendation: str


class CoverLetterRequest(BaseModel):
    session_id: str
    job_title: str
    company_name: str


class CoverLetterResponse(BaseModel):
    session_id: str
    cover_letter: str
