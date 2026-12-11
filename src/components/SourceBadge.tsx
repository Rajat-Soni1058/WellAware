import { Radio } from "lucide-react";
import { SemanticBadge } from "@/components/ui";

export function SourceBadge({ synthetic }: { synthetic: boolean }) {
  return (
    <SemanticBadge tone="info" className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide">
      <Radio className="h-3 w-3" aria-hidden="true" />
      {synthetic ? "Live ML · Synthetic training data" : "Live ML analysis"}
    </SemanticBadge>
  );
}
