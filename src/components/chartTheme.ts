import { useSyncExternalStore } from "react";

export const signalColors = {
  attendance: "#C2415D",
  assignments: "#B45309",
  grades: "#0D9488",
  engagement: "#2563EB",
  missed: "#475569",
  late: "#9A3412",
};

export const priorityColors: Record<string, string> = {
  Low: "#15803D",
  Medium: signalColors.assignments,
  High: signalColors.attendance,
};

export const chartTooltip = {
  contentStyle: {
    backgroundColor: "rgb(var(--inset))",
    borderRadius: 12,
    border: "1px solid rgb(var(--line-strong))",
    boxShadow: "0 8px 24px rgb(23 59 101 / .14)",
    color: "rgb(var(--ink))",
    fontSize: 12,
    maxWidth: "min(220px, 70vw)",
    overflowWrap: "anywhere" as const,
    padding: "8px 12px",
    whiteSpace: "normal" as const,
  },
  labelStyle: { color: "rgb(var(--copy))" },
  itemStyle: { color: "rgb(var(--ink))" },
};

export const chartCursorFill = "rgb(var(--accent) / .08)";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function canAnimate() {
  return !window.matchMedia(motionQuery).matches;
}

export function useChartAnimation() {
  return useSyncExternalStore(subscribeToMotionPreference, canAnimate);
}
