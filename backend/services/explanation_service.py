import logging

import numpy as np

from backend.schemas import FEATURES, Explanation, StudentFeatures

logger = logging.getLogger(__name__)

PERCENTAGES = {
    "attendance_rate": "Attendance",
    "assignment_completion": "Assignment completion",
    "average_grade": "Average grade",
}
COUNTS = {
    "missed_assignments": "missed assignments",
    "late_submissions": "late submissions",
    "classes_missed": "missed classes",
}


def describe(feature, value):
    if feature in PERCENTAGES:
        return f"{PERCENTAGES[feature]} is {value:g}%."
    if feature in COUNTS:
        return f"The input records {value:g} {COUNTS[feature]}."
    if feature == "engagement_score":
        return f"Engagement is {value:g} out of 100."

    label = feature.removesuffix("_change").capitalize()
    if not value:
        return f"{label} was steady."
    verb = "fell" if value < 0 else "rose"
    return f"{label} {verb} by {abs(value):g} points."


class ExplanationService:
    def __init__(self, pipeline, background):
        self.classifier = pipeline.named_steps["classifier"]
        self.background_mean = background.mean(axis=0)
        self.explainer = None
        try:
            import shap

            masker = shap.maskers.Independent(background, max_samples=len(background))
            self.explainer = shap.LinearExplainer(self.classifier, masker)
        except Exception as error:
            logger.warning("SHAP unavailable (%s); using coefficient contributions.", type(error).__name__)

    @property
    def method(self):
        return "shap" if self.explainer is not None else "model_coefficients"

    def explain(self, raw: StudentFeatures, transformed, category):
        class_index = list(self.classifier.classes_).index(category)
        method = self.method
        if self.explainer is not None:
            try:
                # LinearExplainer returns (samples, features, classes) in SHAP 0.48.
                values = self.explainer(transformed).values
                if isinstance(values, list):
                    contributions = np.asarray(values[class_index][0])
                else:
                    contributions = np.asarray(values[0, :, class_index])
                if contributions.shape != (len(FEATURES),) or not np.isfinite(contributions).all():
                    raise ValueError("Unexpected SHAP output")
            except Exception as error:
                logger.warning("SHAP prediction failed (%s); using coefficient contributions.", type(error).__name__)
                method = "model_coefficients"
        if method == "model_coefficients":
            contributions = self.classifier.coef_[class_index] * (transformed[0] - self.background_mean)

        explanations = []
        for index in np.argsort(-np.abs(contributions), kind="stable")[:5]:
            feature = FEATURES[index]
            value = getattr(raw, feature)
            impact = float(contributions[index])
            direction = "increases" if impact > 0 else "decreases" if impact < 0 else "neutral"
            description = describe(feature, value)
            effect = f"This {direction} the model's {category} score." if impact else f"This has no effect on the {category} score."
            explanations.append(Explanation(
                feature=feature, value=value, impact=impact, direction=direction,
                explanation=f"{description} {effect}",
            ))
        return method, explanations
