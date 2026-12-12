import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Bot, LoaderCircle, MessageSquarePlus, Send } from "lucide-react";
import { Brand } from "@/components/Brand";
import { useDemoStudents } from "@/store/demoStudents";
import { ChatApiError, getChatStatus, sendChatMessage, type ChatStatus, type ChatTurn } from "@/services/chatApi";

interface DisplayMessage extends ChatTurn {
  id: string;
}

const welcomeMessage = (): DisplayMessage => ({
  id: "welcome",
  role: "assistant",
  content:
    "Hello! I'm WellAware AI Assistant. I can help you with student wellbeing, academic stress, support resources and general wellbeing-related questions. How can I help you today?",
});

export function Assistant() {
  const { organizationName } = useDemoStudents();
  const [messages, setMessages] = useState<DisplayMessage[]>([welcomeMessage()]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<ChatStatus | null>(null);
  const [statusError, setStatusError] = useState("");
  const [requestError, setRequestError] = useState("");
  const messageEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    getChatStatus(controller.signal)
      .then(setStatus)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setStatusError(error instanceof Error ? error.message : "The AI service status could not be checked.");
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  async function sendMessage() {
    const message = input.trim();
    if (!message || isSending) return;

    const history = messages.slice(1).map(({ role, content }) => ({ role, content }));
    setMessages((current) => [...current, { id: `${Date.now()}-user`, role: "user", content: message }]);
    setInput("");
    setRequestError("");
    setIsSending(true);

    try {
      const response = await sendChatMessage(message, history);
      setMessages((current) => [
        ...current,
        { id: `${Date.now()}-assistant`, role: "assistant", content: response },
      ]);
    } catch (error: unknown) {
      setRequestError(error instanceof ChatApiError
        ? error.message
        : "The AI assistant could not generate a response. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void sendMessage();
    }
  }

  function startNewChat() {
    if (isSending) return;
    setMessages([welcomeMessage()]);
    setInput("");
    setRequestError("");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="border-b border-line bg-white px-4 py-3 shadow-sm sm:px-6">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-raised text-copy transition-colors hover:bg-inset"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Brand />
            <div className="hidden h-9 border-l border-line sm:block" />
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-bold text-ink sm:text-[17px]">WellAware AI Assistant</h1>
              <p className="hidden text-[12px] text-muted sm:block">Your AI-powered student wellbeing support assistant.</p>
            </div>
          </div>
          <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
            <span className="max-w-[45vw] truncate text-[12px] font-medium text-copy sm:max-w-56" title={organizationName ?? undefined}>
              {organizationName}
            </span>
            <button
              type="button"
              onClick={startNewChat}
              disabled={isSending}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-line-strong bg-white px-3 py-2 text-[12px] font-semibold text-copy transition-colors hover:bg-raised disabled:cursor-not-allowed disabled:opacity-50 sm:text-[13px]"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              New Chat
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-4 sm:px-6">
        <div className="border-b border-line/80 py-3 text-center text-[12px] text-muted sm:hidden">
          Your AI-powered student wellbeing support assistant.
        </div>

        {status?.configured === false && (
          <div role="status" className="mt-4 rounded-xl border border-signal-info-border bg-signal-info-bg px-4 py-3 text-[13px] leading-relaxed text-signal-info">
            {status.message ?? "The AI service has not yet been configured. Configure the backend AI settings to enable responses."}
          </div>
        )}
        {statusError && (
          <div role="alert" className="mt-4 rounded-xl border border-signal-warning-border bg-signal-warning-bg px-4 py-3 text-[13px] leading-relaxed text-signal-warning">
            {statusError}
          </div>
        )}

        <section
          aria-label="Chat conversation"
          aria-live="polite"
          className="scrollbar-thin flex-1 space-y-4 overflow-y-auto py-5 sm:py-7"
        >
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`flex max-w-[90%] items-start gap-2.5 sm:max-w-[78%] ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  message.role === "user" ? "bg-accent-soft text-accent" : "bg-accent text-white"
                }`}>
                  {message.role === "assistant"
                    ? <Bot className="h-4 w-4" aria-hidden="true" />
                    : <span className="text-[11px] font-bold" aria-hidden="true">You</span>}
                </span>
                <div className={`rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed shadow-sm sm:text-[14px] ${
                  message.role === "user"
                    ? "rounded-tr-md bg-accent text-white"
                    : "rounded-tl-md border border-line bg-white text-copy"
                }`}>
                  <p className="whitespace-pre-wrap break-words">{message.content}</p>
                </div>
              </div>
            </div>
          ))}
          {isSending && (
            <div className="flex justify-start" role="status" aria-label="WellAware AI Assistant is typing">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="flex items-center gap-2 rounded-2xl rounded-tl-md border border-line bg-white px-4 py-3 text-[13px] text-muted shadow-sm">
                  <LoaderCircle className="h-4 w-4 animate-spin text-accent" aria-hidden="true" />
                  WellAware AI Assistant is thinking…
                </div>
              </div>
            </div>
          )}
          <div ref={messageEndRef} />
        </section>

        {requestError && (
          <div role="alert" className="mb-3 rounded-xl border border-signal-danger-border bg-signal-danger-bg px-4 py-3 text-[13px] leading-relaxed text-signal-danger">
            {requestError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="border-t border-line py-4 sm:py-5">
          <div className="flex items-end gap-2 rounded-2xl border border-line-strong bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-accent/20 sm:gap-3 sm:p-3">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleInputKeyDown}
              maxLength={4000}
              rows={2}
              disabled={isSending}
              placeholder="Ask about student wellbeing or support…"
              aria-label="Message WellAware AI Assistant"
              className="max-h-40 min-h-12 flex-1 resize-y border-0 bg-transparent px-2 py-2 text-[13.5px] leading-relaxed text-ink outline-none placeholder:text-muted focus-visible:ring-0 sm:text-[14px]"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isSending
                ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                : <Send className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
          <p className="mt-2 px-1 text-[11px] leading-relaxed text-muted">
            WellAware AI Assistant provides general support guidance, not a diagnosis or substitute for qualified human care.
          </p>
        </form>
      </main>
    </div>
  );
}
