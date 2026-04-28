from __future__ import annotations

import os

from fastapi import HTTPException
from langchain_nvidia_ai_endpoints import ChatNVIDIA, NVIDIAEmbeddings

from app.core.config import get_settings


def _ensure_nvidia_key() -> None:
    settings = get_settings()
    if not settings.nvidia_api_key:
        raise HTTPException(status_code=500, detail="NVIDIA_API_KEY is not configured")
    os.environ["NVIDIA_API_KEY"] = settings.nvidia_api_key


def get_embeddings() -> NVIDIAEmbeddings:
    _ensure_nvidia_key()
    settings = get_settings()
    return NVIDIAEmbeddings(model=settings.embedding_model, base_url=settings.nvidia_base_url)


def get_chat_model(temperature: float | None = None, max_tokens: int | None = None):
    _ensure_nvidia_key()
    settings = get_settings()
    base_kwargs = {
        "base_url": settings.nvidia_base_url,
        "temperature": settings.llm_temperature if temperature is None else temperature,
        "max_tokens": settings.llm_max_tokens if max_tokens is None else max_tokens,
    }
    primary = ChatNVIDIA(model=settings.primary_llm_model, **base_kwargs)
    fallback = ChatNVIDIA(model=settings.fallback_llm_model, **base_kwargs)
    return primary.with_fallbacks([fallback])
