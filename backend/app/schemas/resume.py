from datetime import datetime

from pydantic import BaseModel

from app.models.session import SessionStatus


class UploadResponse(BaseModel):
    session_id: str
    status: SessionStatus
    detail: str


class MultiUploadResponse(BaseModel):
    sessions: list[UploadResponse]


class StatusResponse(BaseModel):
    session_id: str
    status: SessionStatus
    original_filename: str
    created_at: datetime
    updated_at: datetime
    chunk_count: int
    error: str | None = None
    has_insights: bool = False
