import { cn } from "@/lib/utils";

export function Brand({ tagline = false, inverse = false }: { tagline?: boolean; inverse?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <img
        src="/images/wellaware-logo.svg"
        alt=""
        aria-hidden="true"
        className={cn("h-10 w-10 shrink-0 rounded-xl object-contain shadow-glow", inverse && "ring-1 ring-white/15")}
      />
      <div>
        <div className={cn("text-[17px] font-bold leading-tight tracking-tight", inverse ? "text-white" : "text-ink")}>WellAware</div>
        {tagline && <div className={cn("mt-1 text-[11px] leading-snug", inverse ? "text-blue-100" : "text-muted")}>Notice earlier. Support sooner.</div>}
      </div>
    </div>
  );
}
