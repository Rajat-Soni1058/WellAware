import type { PriorityLevel, StudentFeatures } from "@/data/students";

export const ML_API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
export class MlApiError extends Error {}

type SourceType = "synthetic" | "genuine";
type ExplanationMethod = "shap" | "model_coefficients";
export type Probabilities = Record<PriorityLevel, number>;

export interface MlExplanation {
  feature: keyof StudentFeatures;
  value: number;
  impact: number;
  direction: "increases" | "decreases" | "neutral";
  explanation: string;
}

interface ModelMetadata {
  algorithm: string;
  feature_names: (keyof StudentFeatures)[];
  class_names: PriorityLevel[];
  preprocessing: string[];
  dataset_source: {
    type: SourceType;
    name: string;
    rows: number;
    duplicate_rows_removed: number;
    missing_by_feature: Record<string, number>;
    feature_dtypes: Record<string, string>;
    class_counts: Record<PriorityLevel, number>;
    sha256: string;
    limitations: string;
  };
  uses_synthetic_data: boolean;
  trained_at: string;
  training: {
    seed: number;
    split_sizes: { train: number; validation: number; test: number };
    solver: string;
    max_iter: number;
    regularization_c: number;
    class_weight: null;
    sklearn_version: string;
    evaluation_threshold: number;
  };
}

export interface PredictionResult {
  student_id: string | null;
  prediction: PriorityLevel;
  probabilities: Probabilities;
  threshold: number;
  explanation_method: ExplanationMethod;
  explanations: MlExplanation[];
  summary: string;
  recommended_action: string;
  disclaimer: string;
  model_metadata: ModelMetadata;
}

export interface BackendHealth {
  status: "ok" | "degraded";
  model_available: boolean;
  model_status: "loaded" | "missing" | "error";
  dataset_source_type: SourceType | null;
  explanation_method: ExplanationMethod | null;
  high_threshold: number;
  trained_at: string | null;
}

const priorities: PriorityLevel[] = ["LOW", "MEDIUM", "HIGH"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProbability(value: unknown): value is number {
  return typeof value === "number" && value >= 0 && value <= 1;
}

async function request(path: string, options: RequestInit = {}, timeout = 10000): Promise<unknown> {
  let response: Response;
  try {
    const deadline = AbortSignal.timeout(timeout);
    response = await fetch(`${ML_API_BASE}${path}`, {
      ...options,
      signal: options.signal ? AbortSignal.any([options.signal, deadline]) : deadline,
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new MlApiError("Could not reach the ML backend. Start it with npm run backend:dev and retry.");
  }
  const body: unknown = await response.json().catch(() => undefined);
  if (response.ok) {
    if (body === undefined) throw new MlApiError("The ML backend returned invalid JSON.");
    return body;
  }
  const detail = isRecord(body) ? body.detail : undefined;
  if (typeof detail === "string") throw new MlApiError(detail);
  if (response.status === 422 && Array.isArray(detail)) {
    const messages = detail.flatMap((issue) => {
      if (!isRecord(issue) || !Array.isArray(issue.loc) || typeof issue.msg !== "string") return [];
      const field = issue.loc[1];
      return [typeof field === "string" ? `${field.replace(/_/g, " ")}: ${issue.msg}` : issue.msg];
    });
    if (messages.length) throw new MlApiError(messages.join(". "));
  }
  throw new MlApiError(`The ML backend returned HTTP ${response.status}. Retry the request.`);
}

export async function getBackendHealth(signal?: AbortSignal): Promise<BackendHealth> {
  const body = await request("/health", { signal, cache: "no-store" }, 3500);
  if (!isRecord(body) || (body.status !== "ok" && body.status !== "degraded")
    || typeof body.model_available !== "boolean" || !isProbability(body.high_threshold)) {
    throw new MlApiError("The ML backend returned an invalid health response.");
  }
  return body as unknown as BackendHealth;
}

export async function predictSupportPriority(
  features: StudentFeatures, studentId?: string, signal?: AbortSignal,
): Promise<PredictionResult> {
  const body = await request("/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      attendance_rate: features.attendance_rate,
      attendance_change: features.attendance_change,
      assignment_completion: features.assignment_completion,
      missed_assignments: features.missed_assignments,
      average_grade: features.average_grade,
      grade_change: features.grade_change,
      late_submissions: features.late_submissions,
      engagement_score: features.engagement_score,
      engagement_change: features.engagement_change,
      classes_missed: features.classes_missed,
      student_id: studentId,
    }),
  });
  const probabilities = isRecord(body) ? body.probabilities : undefined;
  if (!isRecord(body) || !isRecord(probabilities)
    || !priorities.some((label) => label === body.prediction)
    || !priorities.every((label) => isProbability(probabilities[label]))
    || Math.abs(priorities.reduce((total, label) => total + Number(probabilities[label]), 0) - 1) > 1e-6
    || !isProbability(body.threshold) || !Array.isArray(body.explanations)
    || (body.explanation_method !== "shap" && body.explanation_method !== "model_coefficients")
    || !isRecord(body.model_metadata) || typeof body.model_metadata.uses_synthetic_data !== "boolean"
    || typeof body.summary !== "string" || typeof body.disclaimer !== "string"
    || typeof body.recommended_action !== "string") {
    throw new MlApiError("The ML backend returned an invalid prediction response.");
  }
  return body as unknown as PredictionResult;
}

export function explanationLabel(method: ExplanationMethod): string {
  return method === "shap" ? "SHAP explanations" : "Model coefficient explanations (fallback)";
}
