from typing import Literal

from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatAskRequest(BaseModel):
    session_id: str
    question: str
    chat_history: list[ChatMessage] = Field(default_factory=list)


class ChatAskResponse(BaseModel):
    session_id: str
    answer: str
