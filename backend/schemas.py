from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

Priority = Literal["LOW", "MEDIUM", "HIGH"]
CLASSES: tuple[Priority, ...] = ("LOW", "MEDIUM", "HIGH")
SourceType = Literal["synthetic", "genuine"]
ExplanationMethod = Literal["shap", "model_coefficients"]
Percentage = Annotated[float, Field(ge=0, le=100)]
Probability = Annotated[float, Field(ge=0, le=1)]


class StudentFeatures(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", allow_inf_nan=False)

    attendance_rate: Percentage
    attendance_change: Annotated[float, Field(ge=-40, le=10)]
    assignment_completion: Percentage
    missed_assignments: Annotated[int, Field(ge=0, le=10)]
    average_grade: Percentage
    grade_change: Annotated[float, Field(ge=-30, le=10)]
    late_submissions: Annotated[int, Field(ge=0, le=10)]
    engagement_score: Percentage
    engagement_change: Annotated[float, Field(ge=-45, le=10)]
    classes_missed: Annotated[int, Field(ge=0, le=15)]


FEATURES = tuple(StudentFeatures.model_fields)


class PredictionRequest(StudentFeatures):
    student_id: Annotated[str, Field(pattern=r"^[a-zA-Z0-9_-]{1,64}$")] | None = None


class Probabilities(BaseModel):
    LOW: Probability
    MEDIUM: Probability
    HIGH: Probability


class Explanation(BaseModel):
    feature: str
    value: int | float
    impact: float
    direction: Literal["increases", "decreases", "neutral"]
    explanation: str


class DatasetSource(BaseModel):
    type: SourceType
    name: str
    rows: int
    duplicate_rows_removed: int
    missing_by_feature: dict[str, int]
    feature_dtypes: dict[str, str]
    class_counts: dict[Priority, int]
    sha256: str
    limitations: str


class TrainingInfo(BaseModel):
    seed: int
    split_sizes: dict[str, int]
    solver: str
    max_iter: int
    regularization_c: float
    class_weight: None
    sklearn_version: str
    evaluation_threshold: Probability


class ModelMetadata(BaseModel):
    algorithm: str
    feature_names: list[str]
    class_names: list[Priority]
    preprocessing: list[str]
    dataset_source: DatasetSource
    uses_synthetic_data: bool
    trained_at: datetime
    training: TrainingInfo


class RuntimeMetadata(ModelMetadata):
    high_threshold: Probability
    explanation_method: ExplanationMethod


class PredictionResponse(BaseModel):
    student_id: str | None
    prediction: Priority
    probabilities: Probabilities
    threshold: Probability
    explanation_method: ExplanationMethod
    explanations: list[Explanation]
    summary: str
    recommended_action: str
    disclaimer: str
    model_metadata: ModelMetadata


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    model_available: bool
    model_status: Literal["loaded", "missing", "error"]
    dataset_source_type: SourceType | None
    explanation_method: ExplanationMethod | None
    high_threshold: Probability
    trained_at: datetime | None
