import { useEffect, useState } from "react";
import { predictSupportPriority, type PredictionResult } from "@/services/mlApi";
import type { Student } from "@/data/students";

type PredictionState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; result: PredictionResult };

export function usePrediction(student?: Student) {
  const [state, setState] = useState<PredictionState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!student) return;
    const controller = new AbortController();
    setState({ status: "loading" });
    predictSupportPriority(student, student.id, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setState({ status: "done", result });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : "Unable to analyze these signals.";
        setState({ status: "error", message });
      });
    return () => controller.abort();
  }, [student, attempt]);

  return { state, refresh: () => setAttempt((previous) => previous + 1) };
}
