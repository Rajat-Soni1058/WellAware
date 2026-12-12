import { ML_API_BASE } from "@/services/mlApi";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatStatus {
  configured: boolean;
  message: string | null;
}

export class ChatApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChatApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function request(
  path: string,
  options: RequestInit,
  signal: AbortSignal | undefined,
  timeoutMs: number
): Promise<unknown> {
  let response: Response;
  try {
    const deadline = AbortSignal.timeout(timeoutMs);
    response = await fetch(`${ML_API_BASE}${path}`, {
      ...options,
      signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new ChatApiError("The AI assistant took too long to respond. Please try again.");
    }
    throw new ChatApiError("Could not reach the WellAware backend. Please try again.");
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    if (response.ok) throw new ChatApiError("The backend returned an invalid response.");
  }

  if (!response.ok) {
    if (response.status === 503) {
      throw new ChatApiError("The AI service has not yet been configured. Check the backend configuration.");
    }
    if (response.status === 504) {
      throw new ChatApiError("The AI assistant took too long to respond. Please try again.");
    }
    if (response.status === 422) {
      throw new ChatApiError("The message could not be accepted. Please shorten it and try again.");
    }
    if (path === "/chat/status") {
      throw new ChatApiError("The AI service status could not be checked. Verify that the backend is running and up to date.");
    }
    throw new ChatApiError("The AI assistant could not generate a response. Please try again.");
  }

  return body;
}

export async function getChatStatus(signal?: AbortSignal): Promise<ChatStatus> {
  const body = await request("/chat/status", { cache: "no-store" }, signal, 3500);
  if (!isRecord(body) || typeof body.configured !== "boolean"
    || (body.message !== null && typeof body.message !== "string")) {
    throw new ChatApiError("The backend returned an invalid AI configuration status.");
  }
  return { configured: body.configured, message: body.message };
}

export async function sendChatMessage(
  message: string,
  history: ChatTurn[],
  signal?: AbortSignal
): Promise<string> {
  const body = await request(
    "/chat",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    },
    signal,
    65000
  );
  if (!isRecord(body) || typeof body.message !== "string" || !body.message.trim()) {
    throw new ChatApiError("The backend returned an invalid AI response.");
  }
  return body.message.trim();
}
