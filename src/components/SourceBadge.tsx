import { Radio } from "lucide-react";

export function SourceBadge({ synthetic }: { synthetic: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-accent">
      <Radio className="h-3 w-3" aria-hidden="true" />
      {synthetic ? "Live ML · Synthetic training data" : "Live ML analysis"}
    </span>
  );
}
