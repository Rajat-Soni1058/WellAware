import pandas as pd

from backend.ml.evaluate import classify
from backend.schemas import CLASSES, FEATURES, ModelMetadata, PredictionRequest, PredictionResponse

ACTIONS = {
    "LOW": "Continue routine support and make resources available.",
    "MEDIUM": "Review recent changes and consider a voluntary advisor check-in.",
    "HIGH": "Prioritize human review and consider offering a voluntary advisor check-in.",
}


class PredictionService:
    def __init__(self, artifact, explainer, threshold):
        self.pipeline = artifact["pipeline"]
        self.metadata = ModelMetadata.model_validate(artifact["metadata"])
        self.explainer = explainer
        self.threshold = threshold

    def predict(self, request: PredictionRequest) -> PredictionResponse:
        frame = pd.DataFrame([request.model_dump(include=set(FEATURES))], columns=FEATURES)
        probabilities = self.pipeline.predict_proba(frame)
        by_class = dict(zip(self.pipeline.classes_, probabilities[0], strict=True))
        category = classify(probabilities, self.pipeline.classes_, self.threshold)[0]
        method, explanations = self.explainer.explain(request, self.pipeline[:-1].transform(frame), category)
        summary = (
            f"The model estimates {category} support priority. The HIGH probability is "
            f"{by_class['HIGH']:.1%} and the HIGH threshold is {self.threshold:.2%}."
        )
        disclaimer = "Model probabilities are uncertain estimates. Human review is required. Support priority is not a diagnosis."
        if self.metadata.uses_synthetic_data:
            disclaimer = f"Trained on synthetic demonstration data. {disclaimer}"
        return PredictionResponse(
            student_id=request.student_id, prediction=category,
            probabilities={label: float(by_class[label]) for label in CLASSES},
            threshold=self.threshold, explanation_method=method, explanations=explanations,
            summary=summary, recommended_action=ACTIONS[category], disclaimer=disclaimer,
            model_metadata=self.metadata,
        )
