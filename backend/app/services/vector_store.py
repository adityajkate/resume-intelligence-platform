from __future__ import annotations

import logging
from pathlib import Path
from typing import Iterable

import faiss
from fastapi import HTTPException
from langchain_community.docstore.in_memory import InMemoryDocstore
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document

from app.core.config import get_settings
from app.models.session import ResumeChunk, SessionMetadata
from app.services.llm import get_embeddings

logger = logging.getLogger(__name__)


def persist_faiss_index(session_id: str, chunks: list[ResumeChunk]) -> Path:
    if not chunks:
        raise HTTPException(status_code=422, detail="Cannot build vector index without chunks")

    settings = get_settings()
    embeddings = get_embeddings()
    texts = [chunk.text for chunk in chunks]
    metadatas = [chunk.metadata for chunk in chunks]
    vectorstore = FAISS.from_texts(texts=texts, embedding=embeddings, metadatas=metadatas)

    vector_path = settings.vector_dir / f"{session_id}.faiss"
    faiss.write_index(vectorstore.index, str(vector_path))
    logger.info("Persisted FAISS index with %s chunks", len(chunks), extra={"session_id": session_id})
    return vector_path


def load_faiss_index(metadata: SessionMetadata) -> FAISS:
    if not metadata.vector_path:
        raise HTTPException(status_code=404, detail="Vector index has not been created")
    vector_path = Path(metadata.vector_path)
    if not vector_path.exists():
        raise HTTPException(status_code=404, detail="Vector index file is missing")

    embeddings = get_embeddings()
    index = faiss.read_index(str(vector_path))
    documents = {
        str(i): Document(page_content=chunk.text, metadata=chunk.metadata)
        for i, chunk in enumerate(metadata.chunks)
    }
    index_to_docstore_id = {i: str(i) for i in range(len(metadata.chunks))}
    return FAISS(
        embedding_function=embeddings,
        index=index,
        docstore=InMemoryDocstore(documents),
        index_to_docstore_id=index_to_docstore_id,
    )


def retrieve_relevant_chunks(metadata: SessionMetadata, query: str, k: int = 6) -> list[Document]:
    vectorstore = load_faiss_index(metadata)
    return vectorstore.similarity_search(query, k=min(k, max(1, metadata.chunk_count)))


def retrieve_relevant_chunks_with_scores(metadata: SessionMetadata, query: str, k: int = 6) -> list[tuple[Document, float]]:
    vectorstore = load_faiss_index(metadata)
    return vectorstore.similarity_search_with_score(query, k=min(k, max(1, metadata.chunk_count)))


def format_documents(documents: Iterable[Document]) -> str:
    return "\n\n".join(f"[Chunk {doc.metadata.get('chunk_index', '?')}]\n{doc.page_content}" for doc in documents)
