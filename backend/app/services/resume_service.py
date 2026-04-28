from __future__ import annotations

import logging
from pathlib import Path

from app.models.session import SessionStatus
from app.services.document_parser import parse_resume, split_resume_text
from app.services.session_store import get_session_store
from app.services.vector_store import persist_faiss_index

logger = logging.getLogger(__name__)


async def process_resume_session(session_id: str) -> None:
    store = get_session_store()
    metadata = store.get(session_id)
    try:
        if not metadata.upload_path:
            raise ValueError("Upload path is missing")
        resume_text = parse_resume(Path(metadata.upload_path))
        chunks = split_resume_text(resume_text, session_id, metadata.original_filename)
        vector_path = persist_faiss_index(session_id, chunks)

        metadata.resume_text = resume_text
        metadata.chunks = chunks
        metadata.chunk_count = len(chunks)
        metadata.vector_path = str(vector_path)
        metadata.status = SessionStatus.READY
        metadata.error = None
        store.save(metadata)
        logger.info("Resume session processed successfully", extra={"session_id": session_id})
    except Exception as exc:
        metadata.status = SessionStatus.FAILED
        metadata.error = str(exc)
        store.save(metadata)
        logger.exception("Resume session processing failed", extra={"session_id": session_id})
