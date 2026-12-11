import numpy as np
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

from backend.schemas import CLASSES


def classify(probabilities, class_names, threshold):
    """Apply the configured HIGH policy to one or more probability rows."""
    index = {label: i for i, label in enumerate(class_names)}
    return np.where(
        probabilities[:, index["HIGH"]] >= threshold,
        "HIGH",
        np.where(probabilities[:, index["LOW"]] >= probabilities[:, index["MEDIUM"]], "LOW", "MEDIUM"),
    )


def evaluate(target, predicted) -> dict:
    report = classification_report(target, predicted, labels=CLASSES, output_dict=True, zero_division=0)
    return {
        "accuracy": accuracy_score(target, predicted),
        "macro_precision": report["macro avg"]["precision"],
        "macro_recall": report["macro avg"]["recall"],
        "macro_f1": report["macro avg"]["f1-score"],
        "high_precision": report["HIGH"]["precision"],
        "high_recall": report["HIGH"]["recall"],
        "per_class": {label: report[label] for label in CLASSES},
        "confusion_matrix": confusion_matrix(target, predicted, labels=CLASSES).tolist(),
    }
