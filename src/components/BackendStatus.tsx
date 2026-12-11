import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getBackendHealth, type BackendHealth } from "@/services/mlApi";
import { cn } from "@/lib/utils";

type HealthState = "checking" | "disconnected" | BackendHealth;
const BackendContext = createContext<HealthState>("checking");

export function BackendStatusProvider({ children }: { children: ReactNode }) {
  const [health, setHealth] = useState<HealthState>("checking");
  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    const check = async () => {
      try {
        const response = await getBackendHealth(controller.signal);
        if (!controller.signal.aborted) setHealth(response);
      } catch {
        if (!controller.signal.aborted) setHealth("disconnected");
      }
      if (!controller.signal.aborted) timer = window.setTimeout(check, 5000);
    };
    void check();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  return <BackendContext.Provider value={health}>{children}</BackendContext.Provider>;
}

export function useBackendStatus() {
  const state = useContext(BackendContext);
  const health = typeof state === "object" ? state : undefined;
  const label = state === "checking" ? "Checking backend" : state === "disconnected"
    ? "Backend disconnected" : state.model_available ? "Model ready" : "Backend connected · Model unavailable";
  return { health, label };
}

export function BackendStatus({ variant = "default" }: { variant?: "default" | "sidebar" }) {
  const { health, label } = useBackendStatus();
  return (
    <span className={cn(
      "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
      variant === "sidebar"
        ? health?.model_available
          ? "border-emerald-300/40 bg-emerald-300/15 text-emerald-100"
          : "border-amber-200/40 bg-amber-200/15 text-amber-100"
        : health?.model_available
          ? "border-accent/25 bg-accent-soft text-accent"
          : "border-amber-400/30 bg-amber-400/10 text-amber-300",
    )} role="status">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current shadow-[0_0_8px_currentColor]" aria-hidden="true" />
      {label}
    </span>
  );
}
