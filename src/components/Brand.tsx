import { Activity } from "lucide-react";

export function Brand({ tagline = false }: { tagline?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent-soft text-accent shadow-glow">
        <Activity className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        <div className="text-[17px] font-bold leading-tight tracking-tight text-ink">WellAware</div>
        {tagline && <div className="mt-1 text-[11px] leading-snug text-muted">Notice earlier. Support sooner.</div>}
      </div>
    </div>
  );
}
