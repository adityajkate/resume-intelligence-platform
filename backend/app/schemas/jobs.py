from enum import Enum

from pydantic import BaseModel, Field


class JobType(str, Enum):
    REMOTE = "remote"
    ONSITE = "onsite"
    HYBRID = "hybrid"
    INTERNSHIP = "internship"
    PARTTIME = "parttime"
    FULLTIME = "fulltime"


class JobSearchRequest(BaseModel):
    query: str
    location: str = "United States"
    job_type: JobType = JobType.REMOTE
    page: int = Field(default=1, ge=1)
    limit: int = Field(default=10, ge=1, le=25)


class JobResult(BaseModel):
    title: str
    company: str
    location: str
    job_type: str = ""
    source: str
    apply_url: str
    description: str = ""
    posted_at: str = ""
    salary: str = ""


class JobSearchResponse(BaseModel):
    provider: str
    fallback_used: bool
    page: int
    limit: int
    total_estimate: int | None = None
    jobs: list[JobResult]
