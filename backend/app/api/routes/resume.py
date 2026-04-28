from fastapi import APIRouter, BackgroundTasks, File, HTTPException, Request, UploadFile, status

from app.core.limits import limiter
from app.schemas.common import MessageResponse
from app.schemas.resume import MultiUploadResponse, StatusResponse, UploadResponse
from app.services.document_parser import save_upload_file, validate_upload_file
from app.services.resume_service import process_resume_session
from app.services.session_store import get_session_store

router = APIRouter(prefix="/resume", tags=["resume"])


async def _create_upload_session(file: UploadFile, background_tasks: BackgroundTasks) -> UploadResponse:
    validate_upload_file(file)
    store = get_session_store()
    metadata = store.create(file.filename or "resume", file.content_type or "application/octet-stream")
    try:
        upload_path, size_bytes = await save_upload_file(file, metadata.session_id)
        metadata.upload_path = str(upload_path)
        metadata.size_bytes = size_bytes
        store.save(metadata)
        background_tasks.add_task(process_resume_session, metadata.session_id)
    except Exception:
        store.delete(metadata.session_id)
        raise
    return UploadResponse(session_id=metadata.session_id, status=metadata.status, detail="Resume upload accepted and processing has started")


@router.post("/upload", response_model=UploadResponse, status_code=status.HTTP_202_ACCEPTED)
@limiter.limit("10/minute")
async def upload_resume(request: Request, background_tasks: BackgroundTasks, file: UploadFile = File(...)) -> UploadResponse:
    return await _create_upload_session(file, background_tasks)


@router.post("/upload-multiple", response_model=MultiUploadResponse, status_code=status.HTTP_202_ACCEPTED)
@limiter.limit("10/minute")
async def upload_multiple_resumes(request: Request, background_tasks: BackgroundTasks, files: list[UploadFile] = File(...)) -> MultiUploadResponse:
    if len(files) > 3:
        raise HTTPException(status_code=400, detail="You can upload at most three resumes at a time")
    sessions = [await _create_upload_session(file, background_tasks) for file in files]
    return MultiUploadResponse(sessions=sessions)


@router.get("/status/{session_id}", response_model=StatusResponse)
async def resume_status(session_id: str) -> StatusResponse:
    metadata = get_session_store().get(session_id)
    return StatusResponse(
        session_id=metadata.session_id,
        status=metadata.status,
        original_filename=metadata.original_filename,
        created_at=metadata.created_at,
        updated_at=metadata.updated_at,
        chunk_count=metadata.chunk_count,
        error=metadata.error,
        has_insights=metadata.insight_data is not None,
    )


@router.delete("/{session_id}", response_model=MessageResponse)
async def delete_resume_session(session_id: str) -> MessageResponse:
    get_session_store().delete(session_id)
    return MessageResponse(detail="Session deleted")
