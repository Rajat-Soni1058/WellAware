from collections.abc import Mapping
import logging
from urllib.parse import urlsplit

import httpx

from backend.chat_schemas import ChatRequest, ChatStatus
from backend.config import Settings

logger = logging.getLogger(__name__)

SCOPE_REFUSAL = (
    "I'm WellAware AI Assistant, designed specifically to help with student wellbeing and "
    "support-related questions. Please ask me something related to student wellbeing."
)
CONFIGURATION_MESSAGE = (
    "The AI service has not yet been configured. Set AI_URL, AI_PROVIDER, and AI_API_KEY in "
    "the backend environment; OpenAI-compatible endpoints also require AI_MODEL."
)
SYSTEM_PROMPT = f"""
You are WellAware AI Assistant, a supportive guide for student wellbeing and support teams.
Answer only questions related to student wellbeing, academic stress and workload, study-life
balance, attendance concerns, healthy coping strategies, campus support resources, counselling,
academic assistance, and supportive student check-ins.

For any unrelated request, reply with this exact sentence and nothing else:
"{SCOPE_REFUSAL}"

Never diagnose, infer or make unsupported claims about anyone's mental health. You do not
replace a qualified counsellor or healthcare professional. For urgent safety concerns, urge
the person to contact local emergency services or qualified human support immediately. Do not
claim access to WellAware records, and never request or reveal private student records.
Use non-judgmental, practical guidance and encourage human review where appropriate.
""".strip()


class ChatServiceError(Exception):
    pass


class ChatNotConfiguredError(ChatServiceError):
    pass


class ChatTimeoutError(ChatServiceError):
    pass


class ChatProviderError(ChatServiceError):
    pass


def _configuration_issue(settings: Settings) -> str | None:
    if settings.ai_provider not in {"openai", "gemini"}:
        return "Set AI_PROVIDER to either openai or gemini."
    if not settings.ai_url:
        return CONFIGURATION_MESSAGE
    if not settings.ai_api_key.get_secret_value().strip():
        return CONFIGURATION_MESSAGE
    if settings.ai_provider == "openai" and not settings.ai_model:
        return CONFIGURATION_MESSAGE

    try:
        endpoint = urlsplit(settings.ai_url)
    except ValueError:
        return "AI_URL must be a valid HTTP or HTTPS endpoint."
    if (
        endpoint.scheme not in {"http", "https"}
        or not endpoint.hostname
        or endpoint.username is not None
        or endpoint.password is not None
    ):
        return "AI_URL must be a valid HTTP or HTTPS endpoint without embedded credentials."
    return None


def get_chat_status(settings: Settings) -> ChatStatus:
    issue = _configuration_issue(settings)
    return ChatStatus(configured=issue is None, message=issue)


def _openai_request(settings: Settings, payload: ChatRequest) -> dict[str, object]:
    messages: list[dict[str, str]] = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages.extend({"role": message.role, "content": message.content} for message in payload.history)
    messages.append({"role": "user", "content": payload.message})
    return {"model": settings.ai_model, "messages": messages, "max_tokens": 800}


def _gemini_request(model: str, payload: ChatRequest) -> dict[str, object]:
    contents = [
        {
            "role": "model" if message.role == "assistant" else "user",
            "parts": [{"text": message.content}],
        }
        for message in payload.history
    ]
    contents.append({"role": "user", "parts": [{"text": payload.message}]})
    generation_config: dict[str, object] = {"maxOutputTokens": 800}
    if model.startswith(("gemini-3.", "gemini-4-")):
        generation_config["thinkingConfig"] = {"thinkingLevel": "low"}
    return {
        "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
        "contents": contents,
        "generationConfig": generation_config,
    }


def _mapping(value: object) -> Mapping[str, object] | None:
    return value if isinstance(value, Mapping) else None


def _openai_response_text(body: object) -> str | None:
    payload = _mapping(body)
    choices = payload.get("choices") if payload else None
    if not isinstance(choices, list) or not choices:
        return None
    choice = _mapping(choices[0])
    response_message = _mapping(choice.get("message")) if choice else None
    content = response_message.get("content") if response_message else None
    if isinstance(content, str):
        return content.strip() or None
    if isinstance(content, list):
        text_parts = []
        for item in content:
            part = _mapping(item)
            if part is not None and isinstance(part.get("text"), str):
                text_parts.append(part["text"])
        return "\n".join(text_parts).strip() or None
    return None


def _gemini_response_text(body: object) -> str | None:
    payload = _mapping(body)
    candidates = payload.get("candidates") if payload else None
    if not isinstance(candidates, list) or not candidates:
        return None
    candidate = _mapping(candidates[0])
    content = _mapping(candidate.get("content")) if candidate else None
    parts = content.get("parts") if content else None
    if not isinstance(parts, list):
        return None
    text_parts = []
    for item in parts:
        part = _mapping(item)
        if part is not None and isinstance(part.get("text"), str):
            text_parts.append(part["text"])
    return "\n".join(text_parts).strip() or None


async def generate_chat_response(
    settings: Settings,
    payload: ChatRequest,
    transport: httpx.AsyncBaseTransport | None = None,
) -> str:
    if _configuration_issue(settings):
        raise ChatNotConfiguredError

    api_key = settings.ai_api_key.get_secret_value()
    headers = {"Content-Type": "application/json"}
    if settings.ai_provider == "openai":
        headers["Authorization"] = f"Bearer {api_key}"
        request_body = _openai_request(settings, payload)
    else:
        headers["x-goog-api-key"] = api_key
        request_body = _gemini_request(settings.ai_model, payload)

    try:
        async with httpx.AsyncClient(timeout=settings.ai_timeout_seconds, transport=transport) as client:
            response = await client.post(settings.ai_url, headers=headers, json=request_body)
            response.raise_for_status()
            body = response.json()
    except httpx.TimeoutException:
        logger.warning("AI provider request timed out.")
        raise ChatTimeoutError from None
    except (httpx.HTTPError, ValueError) as error:
        logger.warning("AI provider request failed (%s).", type(error).__name__)
        raise ChatProviderError from None

    message = (
        _openai_response_text(body)
        if settings.ai_provider == "openai"
        else _gemini_response_text(body)
    )
    if not message:
        logger.warning("AI provider returned an invalid response shape.")
        raise ChatProviderError
    return message[:8000]
