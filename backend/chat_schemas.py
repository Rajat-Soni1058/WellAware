from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ChatMessage(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")

    role: Literal["user", "assistant"]
    content: Annotated[str, Field(min_length=1, max_length=4000)]

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str) -> str:
        content = value.strip()
        if not content:
            raise ValueError("Message content cannot be empty.")
        return content


class ChatRequest(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")

    message: Annotated[str, Field(min_length=1, max_length=4000)]
    history: list[ChatMessage] = Field(default_factory=list, max_length=12)

    @field_validator("message")
    @classmethod
    def validate_message(cls, value: str) -> str:
        message = value.strip()
        if not message:
            raise ValueError("Message cannot be empty.")
        return message


class ChatResponse(BaseModel):
    message: Annotated[str, Field(min_length=1, max_length=8000)]


class ChatStatus(BaseModel):
    configured: bool
    message: str | None = None
