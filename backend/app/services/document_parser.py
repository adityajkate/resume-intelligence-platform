from __future__ import annotations

import logging
import re
from pathlib import Path

import fitz
from docx import Document as DocxDocument
from fastapi import HTTPException, UploadFile, status
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.config import get_settings
from app.models.session import ResumeChunk

logger = logging.getLogger(__name__)

PDF_MIME = "application/pdf"
DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
SUPPORTED_EXTENSIONS = {".pdf", ".docx"}
SUPPORTED_MIME_TYPES = {PDF_MIME, DOCX_MIME}


def validate_upload_file(file: UploadFile) -> None:
    filename = file.filename or ""
    suffix = Path(filename).suffix.lower()
    if suffix not in SUPPORTED_EXTENSIONS:
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Only PDF and DOCX files are supported")
    if file.content_type and file.content_type not in SUPPORTED_MIME_TYPES:
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Invalid file content type")


async def save_upload_file(file: UploadFile, session_id: str) -> tuple[Path, int]:
    settings = get_settings()
    suffix = Path(file.filename or "resume").suffix.lower()
    destination = settings.upload_dir / f"{session_id}{suffix}"
    total = 0

    with destination.open("wb") as output:
        while True:
            chunk = await file.read(1024 * 1024)
            if not chunk:
                break
            total += len(chunk)
            if total > settings.max_upload_bytes:
                output.close()
                destination.unlink(missing_ok=True)
                raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail=f"Upload exceeds {settings.max_upload_mb} MB")
            output.write(chunk)

    if total == 0:
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    return destination, total


def parse_resume(path: Path) -> str:
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        return _parse_pdf(path)
    if suffix == ".docx":
        return _parse_docx(path)
    raise HTTPException(status_code=415, detail="Unsupported resume format")


def _parse_pdf(path: Path) -> str:
    try:
        with fitz.open(path) as doc:
            pages = [page.get_text("text") for page in doc]
    except Exception as exc:
        logger.exception("Failed to parse PDF")
        raise HTTPException(status_code=422, detail="Could not parse PDF resume") from exc
    return _clean_text("\n".join(pages))


def _parse_docx(path: Path) -> str:
    try:
        document = DocxDocument(str(path))
        lines: list[str] = []
        lines.extend(p.text for p in document.paragraphs if p.text.strip())
        for table in document.tables:
            for row in table.rows:
                cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if cells:
                    lines.append(" | ".join(cells))
    except Exception as exc:
        logger.exception("Failed to parse DOCX")
        raise HTTPException(status_code=422, detail="Could not parse DOCX resume") from exc
    return _clean_text("\n".join(lines))


def _clean_text(text: str) -> str:
    text = text.replace("\x00", " ")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    cleaned = text.strip()
    if len(cleaned) < 40:
        raise HTTPException(status_code=422, detail="Resume text is too short or could not be extracted")
    return cleaned


def split_resume_text(text: str, session_id: str, filename: str) -> list[ResumeChunk]:
    splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    chunks = splitter.split_text(text)
    return [
        ResumeChunk(
            text=chunk,
            metadata={"session_id": session_id, "chunk_index": index, "source": filename},
        )
        for index, chunk in enumerate(chunks)
    ]
