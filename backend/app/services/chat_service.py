from __future__ import annotations

import json
from collections.abc import AsyncGenerator

from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate

from app.schemas.chat import ChatMessage
from app.services.chains import CHAT_SYSTEM_PROMPT, CHAT_USER_TEMPLATE
from app.services.llm import get_chat_model
from app.services.session_store import get_session_store
from app.services.vector_store import format_documents, retrieve_relevant_chunks


def _format_history(history: list[ChatMessage]) -> str:
    if not history:
        return "No prior conversation."
    return "\n".join(f"{message.role}: {message.content}" for message in history[-10:])


def _chat_inputs(session_id: str, question: str, chat_history: list[ChatMessage]) -> dict[str, str]:
    metadata = get_session_store().require_ready(session_id)
    docs = retrieve_relevant_chunks(metadata, question, k=7)
    return {
        "context": format_documents(docs),
        "chat_history": _format_history(chat_history),
        "question": question,
    }


def _chat_chain():
    prompt = ChatPromptTemplate.from_messages([("system", CHAT_SYSTEM_PROMPT), ("user", CHAT_USER_TEMPLATE)])
    return prompt | get_chat_model(max_tokens=1200) | StrOutputParser()


async def ask_resume_question(session_id: str, question: str, chat_history: list[ChatMessage]) -> str:
    return (await _chat_chain().ainvoke(_chat_inputs(session_id, question, chat_history))).strip()


async def stream_resume_answer(session_id: str, question: str, chat_history: list[ChatMessage]) -> AsyncGenerator[str, None]:
    inputs = _chat_inputs(session_id, question, chat_history)
    chain = _chat_chain()
    try:
        async for token in chain.astream(inputs):
            if token:
                yield f"data: {json.dumps({'token': token})}\n\n"
        yield f"data: {json.dumps({'done': True})}\n\n"
    except Exception as exc:
        yield f"data: {json.dumps({'error': str(exc)})}\n\n"
