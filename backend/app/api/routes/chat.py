from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.core.limits import limiter
from app.schemas.chat import ChatAskRequest, ChatAskResponse
from app.services.chat_service import ask_resume_question, stream_resume_answer

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/ask", response_model=ChatAskResponse)
@limiter.limit("10/minute")
async def ask(request: Request, payload: ChatAskRequest) -> ChatAskResponse:
    answer = await ask_resume_question(payload.session_id, payload.question, payload.chat_history)
    return ChatAskResponse(session_id=payload.session_id, answer=answer)


@router.post("/ask/stream")
@limiter.limit("10/minute")
async def ask_stream(request: Request, payload: ChatAskRequest) -> StreamingResponse:
    return StreamingResponse(
        stream_resume_answer(payload.session_id, payload.question, payload.chat_history),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive", "X-Accel-Buffering": "no"},
    )
