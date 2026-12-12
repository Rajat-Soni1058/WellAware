import { useEffect, useMemo, useState } from "react";
import { predictSupportPriority, type PredictionResult } from "@/services/mlApi";
import type { Student, StudentFeatures } from "@/data/students";

type PredictionState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; result: PredictionResult };

export function usePrediction(student?: Student) {
  const [state, setState] = useState<PredictionState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const predictionInput = useMemo(() => {
    if (!student) return undefined;
    const features: StudentFeatures = {
      attendance_rate: student.attendance_rate,
      attendance_change: student.attendance_change,
      assignment_completion: student.assignment_completion,
      missed_assignments: student.missed_assignments,
      average_grade: student.average_grade,
      grade_change: student.grade_change,
      late_submissions: student.late_submissions,
      engagement_score: student.engagement_score,
      engagement_change: student.engagement_change,
      classes_missed: student.classes_missed,
    };
    return { studentId: student.id, features };
  }, [
    student?.id,
    student?.attendance_rate,
    student?.attendance_change,
    student?.assignment_completion,
    student?.missed_assignments,
    student?.average_grade,
    student?.grade_change,
    student?.late_submissions,
    student?.engagement_score,
    student?.engagement_change,
    student?.classes_missed,
  ]);

  useEffect(() => {
    if (!predictionInput) return;
    const controller = new AbortController();
    setState({ status: "loading" });
    predictSupportPriority(predictionInput.features, predictionInput.studentId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setState({ status: "done", result });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : "Unable to analyze these signals.";
        setState({ status: "error", message });
      });
    return () => controller.abort();
  }, [predictionInput, attempt]);

  return { state, refresh: () => setAttempt((previous) => previous + 1) };
}
