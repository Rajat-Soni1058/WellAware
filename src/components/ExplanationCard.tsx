import {
  CalendarClock,
  CalendarX,
  ClipboardList,
  GraduationCap,
  HeartHandshake,
  TrendingDown,
  WalletCards,
  BookOpenCheck,
} from "lucide-react";
import type { MlExplanation } from "@/services/mlApi";
import { cn } from "@/lib/utils";

/** "Assignment completion" (or "assignment_completion") -> "assignment_completion" */
export function keyifyFeature(feature: string): string {
  return feature.trim().toLowerCase().replace(/\s+/g, "_");
}

/** Feature-specific value formatting (no raw SHAP/impact numbers are shown). */
export function formatFeatureValue(feature: string, value: number | string): string {
  const key = keyifyFeature(feature);
  const n = Number(value);
  if (Number.isNaN(n)) return String(value);
  switch (key) {
    case "assignment_completion":
    case "attendance_rate":
    case "average_grade":
      return `${n}%`;
    case "engagement_score":
      return `${n}/100`;
    case "attendance_change":
    case "grade_change":
    case "engagement_change":
      return `${n} pts`;
    default:
      return `${n}`;
  }
}

const explanationIcons: Record<string, { icon: typeof TrendingDown; tone: string }> = {
  attendance_rate: { icon: CalendarX, tone: "bg-rose-400/10 text-rose-300" },
  attendance_change: { icon: TrendingDown, tone: "bg-rose-400/10 text-rose-300" },
  assignment_completion: { icon: ClipboardList, tone: "bg-amber-400/10 text-amber-300" },
  missed_assignments: { icon: WalletCards, tone: "bg-amber-400/10 text-amber-300" },
  average_grade: { icon: GraduationCap, tone: "bg-inset text-muted" },
  grade_change: { icon: TrendingDown, tone: "bg-inset text-muted" },
  late_submissions: { icon: CalendarClock, tone: "bg-amber-400/10 text-amber-300" },
  engagement_score: { icon: HeartHandshake, tone: "bg-cyan-400/10 text-cyan-300" },
  engagement_change: { icon: TrendingDown, tone: "bg-cyan-400/10 text-cyan-300" },
  classes_missed: { icon: CalendarX, tone: "bg-rose-400/10 text-rose-300" },
  signal: { icon: BookOpenCheck, tone: "bg-accent-soft text-accent" },
};

/**
 * One per-signal explanation card shared by the Student Profile and
 * Analyze Student pages. Feature / formatted value / model explanation.
 */
export function ExplanationCard({ explanation }: { explanation: MlExplanation }) {
  const meta = explanationIcons[keyifyFeature(explanation.feature)] ?? explanationIcons.signal;
  const Icon = meta.icon;
  const formattedValue = formatFeatureValue(explanation.feature, explanation.value);

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-start gap-3.5">
        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", meta.tone)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
            {explanation.feature.replace(/_/g, " ")}
          </div>
          <div className="mt-0.5 text-[14px] font-bold tabular-nums text-ink">{formattedValue}</div>
          <p className="mt-1 text-[13px] leading-snug text-copy">{explanation.explanation}</p>
        </div>
      </div>
    </div>
  );
}
