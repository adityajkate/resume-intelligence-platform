from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


class SessionStatus(str, Enum):
    PROCESSING = "processing"
    READY = "ready"
    FAILED = "failed"
    DELETED = "deleted"


class ResumeChunk(BaseModel):
    text: str
    metadata: dict[str, Any] = Field(default_factory=dict)


class SessionMetadata(BaseModel):
    session_id: str
    original_filename: str
    content_type: str
    size_bytes: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: SessionStatus = SessionStatus.PROCESSING
    error: str | None = None
    upload_path: str | None = None
    vector_path: str | None = None
    resume_text: str = ""
    chunk_count: int = 0
    chunks: list[ResumeChunk] = Field(default_factory=list)
    insight_data: dict[str, Any] | None = None

    def touch(self) -> None:
        self.updated_at = datetime.now(timezone.utc)
