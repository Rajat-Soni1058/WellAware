from fastapi import APIRouter, HTTPException, Request

from backend.chat_schemas import ChatRequest, ChatResponse, ChatStatus
from backend.services.chat_service import (
    ChatNotConfiguredError,
    ChatProviderError,
    ChatTimeoutError,
    generate_chat_response,
    get_chat_status,
)

router = APIRouter(tags=["ai-assistant"])


@router.get("/chat/status", response_model=ChatStatus)
def chat_status(request: Request) -> ChatStatus:
    return get_chat_status(request.app.state.settings)


@router.post(
    "/chat",
    response_model=ChatResponse,
    responses={502: {"description": "AI provider error"}, 503: {"description": "AI service not configured"}},
)
async def chat(payload: ChatRequest, request: Request) -> ChatResponse:
    try:
        message = await generate_chat_response(request.app.state.settings, payload)
    except ChatNotConfiguredError:
        raise HTTPException(503, get_chat_status(request.app.state.settings).message) from None
    except ChatTimeoutError:
        raise HTTPException(504, "The AI assistant took too long to respond. Please try again.") from None
    except ChatProviderError:
        raise HTTPException(502, "The AI assistant could not generate a response. Please try again.") from None
    return ChatResponse(message=message)
