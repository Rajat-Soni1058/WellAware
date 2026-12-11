import { useSyncExternalStore } from "react";

export const signalColors = {
  attendance: "#F698A8",
  assignments: "#F1BF74",
  grades: "#5EEAD4",
  engagement: "#7CC9F5",
  missed: "#9AB8C5",
  late: "#EEA77F",
};

export const priorityColors: Record<string, string> = {
  Low: "#6EE7AD",
  Medium: signalColors.assignments,
  High: signalColors.attendance,
};

export const chartTooltip = {
  contentStyle: {
    backgroundColor: "rgb(var(--inset))",
    borderRadius: 12,
    border: "1px solid rgb(var(--line-strong))",
    boxShadow: "0 8px 24px rgb(0 9 16 / .35)",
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
