from __future__ import annotations

import json
import logging
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import HTTPException, status

from app.core.config import get_settings
from app.models.session import SessionMetadata, SessionStatus

logger = logging.getLogger(__name__)


class SessionStore:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.settings.ensure_directories()

    def _meta_path(self, session_id: str) -> Path:
        return self.settings.vector_dir / f"{session_id}_meta.json"

    def create(self, original_filename: str, content_type: str) -> SessionMetadata:
        session_id = str(uuid.uuid4())
        metadata = SessionMetadata(
            session_id=session_id,
            original_filename=original_filename,
            content_type=content_type,
            status=SessionStatus.PROCESSING,
        )
        self.save(metadata)
        logger.info("Created resume session", extra={"session_id": session_id})
        return metadata

    def save(self, metadata: SessionMetadata) -> None:
        metadata.touch()
        path = self._meta_path(metadata.session_id)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(metadata.model_dump_json(indent=2), encoding="utf-8")

    def get(self, session_id: str) -> SessionMetadata:
        path = self._meta_path(session_id)
        if not path.exists():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
        try:
            payload = json.loads(path.read_text(encoding="utf-8"))
            return SessionMetadata.model_validate(payload)
        except HTTPException:
            raise
        except Exception as exc:  # pragma: no cover - defensive against manual file edits
            logger.exception("Failed to read session metadata", extra={"session_id": session_id})
            raise HTTPException(status_code=500, detail="Session metadata is corrupted") from exc

    def require_ready(self, session_id: str) -> SessionMetadata:
        metadata = self.get(session_id)
        if metadata.status == SessionStatus.FAILED:
            raise HTTPException(status_code=422, detail=f"Resume processing failed: {metadata.error}")
        if metadata.status != SessionStatus.READY:
            raise HTTPException(status_code=409, detail="Resume is still processing")
        return metadata

    def list_sessions(self) -> list[SessionMetadata]:
        sessions: list[SessionMetadata] = []
        for path in self.settings.vector_dir.glob("*_meta.json"):
            try:
                sessions.append(SessionMetadata.model_validate_json(path.read_text(encoding="utf-8")))
            except Exception:
                logger.warning("Skipping unreadable metadata file %s", path)
        return sessions

    def delete(self, session_id: str) -> None:
        metadata = self.get(session_id)
        paths = [self._meta_path(session_id), self.settings.vector_dir / f"{session_id}.faiss"]
        if metadata.upload_path:
            paths.append(Path(metadata.upload_path))
        for path in paths:
            try:
                if path.exists():
                    path.unlink()
            except Exception:
                logger.warning("Could not delete session file %s", path, extra={"session_id": session_id})
        logger.info("Deleted resume session", extra={"session_id": session_id})

    def delete_if_expired(self, metadata: SessionMetadata, ttl_hours: int) -> bool:
        age_seconds = (datetime.now(timezone.utc) - metadata.created_at).total_seconds()
        if age_seconds >= ttl_hours * 3600:
            self.delete(metadata.session_id)
            return True
        return False


def get_session_store() -> SessionStore:
    return SessionStore()
