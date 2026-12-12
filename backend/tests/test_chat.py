import asyncio
import json

import httpx
import pytest

from backend.chat_schemas import ChatMessage, ChatRequest
from backend.config import Settings
from backend.services.chat_service import (
    ChatProviderError,
    ChatTimeoutError,
    generate_chat_response,
    get_chat_status,
)


def test_chat_is_friendly_when_not_configured(client):
    status = client.get("/chat/status")
    response = client.post("/chat", json={"message": "How can I support a student?", "history": []})

    assert status.status_code == 200
    assert status.json()["configured"] is False
    assert "not yet been configured" in status.json()["message"]
    assert response.status_code == 503
    assert "not yet been configured" in response.json()["detail"]


def test_chat_rejects_empty_messages_without_echoing_input(client):
    response = client.post("/chat", json={"message": "   ", "history": []})

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", "message"]
    assert "   " not in response.text


def test_openai_compatible_chat_request_format():
    captured = {}

    def handle(request: httpx.Request) -> httpx.Response:
        captured["headers"] = request.headers
        captured["body"] = json.loads(request.content)
        return httpx.Response(200, json={"choices": [{"message": {"content": "Try a supportive check-in."}}]})

    settings = Settings(
        ai_url="https://provider.example/v1/chat/completions",
        ai_provider="openai",
        ai_api_key="test-key",
        ai_model="test-model",
    )
    payload = ChatRequest(
        message="How can I support a student?",
        history=[ChatMessage(role="user", content="A student is stressed."), ChatMessage(role="assistant", content="Listen without judgment.")],
    )

    response = asyncio.run(
        generate_chat_response(settings, payload, transport=httpx.MockTransport(handle))
    )

    assert response == "Try a supportive check-in."
    assert captured["headers"]["authorization"] == "Bearer test-key"
    assert captured["body"]["model"] == "test-model"
    assert captured["body"]["messages"][0]["role"] == "system"
    assert captured["body"]["messages"][-2]["role"] == "assistant"
    assert captured["body"]["messages"][-1]["content"] == payload.message


def test_gemini_request_format():
    captured = {}

    def handle(request: httpx.Request) -> httpx.Response:
        captured["headers"] = request.headers
        captured["body"] = json.loads(request.content)
        return httpx.Response(
            200,
            json={"candidates": [{"content": {"parts": [{"text": "Offer practical support."}]}}]},
        )

    settings = Settings(
        ai_url="https://provider.example/v1beta/models/gemini-3.8-flash:generateContent",
        ai_provider="gemini",
        ai_api_key="test-key",
        ai_model="gemini-3.8-flash",
    )
    payload = ChatRequest(
        message="How can I support a student?",
        history=[ChatMessage(role="assistant", content="Listen without judgment.")],
    )

    response = asyncio.run(
        generate_chat_response(settings, payload, transport=httpx.MockTransport(handle))
    )

    assert response == "Offer practical support."
    assert captured["headers"]["x-goog-api-key"] == "test-key"
    assert captured["body"]["contents"][0]["role"] == "model"
    assert captured["body"]["contents"][-1]["role"] == "user"
    assert "student wellbeing" in captured["body"]["systemInstruction"]["parts"][0]["text"]
    assert captured["body"]["generationConfig"]["thinkingConfig"]["thinkingLevel"] == "low"


def test_chat_configuration_requires_openai_model():
    status = get_chat_status(
        Settings(
            ai_url="https://provider.example/v1/chat/completions",
            ai_api_key="test-key",
        )
    )

    assert status.configured is False
    assert "AI_MODEL" in (status.message or "")


def test_provider_errors_are_sanitized():
    def handle(_: httpx.Request) -> httpx.Response:
        return httpx.Response(401, json={"error": "private provider detail"})

    settings = Settings(
        ai_url="https://provider.example/v1/chat/completions",
        ai_provider="openai",
        ai_api_key="test-key",
        ai_model="test-model",
    )

    with pytest.raises(ChatProviderError) as error:
        asyncio.run(generate_chat_response(settings, ChatRequest(message="wellbeing"), transport=httpx.MockTransport(handle)))

    assert "private provider detail" not in str(error.value)


def test_provider_timeouts_are_reported_without_provider_details():
    def handle(_: httpx.Request) -> httpx.Response:
        raise httpx.ReadTimeout("private timeout detail")

    settings = Settings(
        ai_url="https://provider.example/v1/chat/completions",
        ai_provider="openai",
        ai_api_key="test-key",
        ai_model="test-model",
    )

    with pytest.raises(ChatTimeoutError) as error:
        asyncio.run(generate_chat_response(settings, ChatRequest(message="wellbeing"), transport=httpx.MockTransport(handle)))

    assert "private timeout detail" not in str(error.value)
