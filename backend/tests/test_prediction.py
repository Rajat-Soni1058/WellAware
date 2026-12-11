import sys

import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient

from backend.config import Settings
from backend.main import create_app
from backend.ml.evaluate import classify
from backend.schemas import CLASSES, FEATURES


def test_valid_prediction(client, features):
    response = client.post("/predict", json={**features, "student_id": "demo-01"})
    assert response.status_code == 200, response.text
    result = response.json()
    assert result["student_id"] == "demo-01"
    assert result["prediction"] in CLASSES
    probabilities = result["probabilities"]
    assert list(probabilities) == list(CLASSES)
    assert all(0 <= p <= 1 for p in probabilities.values())
    assert sum(probabilities.values()) == pytest.approx(1)
    assert result["threshold"] == 0.40
    assert result["model_metadata"]["uses_synthetic_data"] is True
    assert "support priority" in result["summary"]


def test_high_threshold_policy():
    class_names = ["HIGH", "LOW", "MEDIUM"]
    probabilities = np.array([[.40, .55, .05], [.39, .35, .26], [.39, .20, .41]])
    assert classify(probabilities, class_names, .40).tolist() == ["HIGH", "LOW", "MEDIUM"]


def test_configured_threshold_does_not_change_probabilities(artifact_path, client, features, monkeypatch):
    default = client.post("/predict", json=features).json()
    monkeypatch.setenv("WELLAWARE_MODEL_PATH", str(artifact_path))
    monkeypatch.setenv("HIGH_THRESHOLD", "1")
    with TestClient(create_app(), base_url="http://localhost") as alternate:
        adjusted = alternate.post("/predict", json=features).json()
        assert alternate.get("/metadata").json()["high_threshold"] == 1
    assert default["prediction"] == "HIGH"
    assert adjusted["prediction"] in ("LOW", "MEDIUM")
    assert adjusted["threshold"] == 1
    assert adjusted["probabilities"] == default["probabilities"]


def test_shap_matches_selected_class_score(client, features):
    result = client.post("/predict", json=features).json()
    assert result["explanation_method"] == "shap"
    explanations = result["explanations"]
    assert len({explanation["feature"] for explanation in explanations}) == 5
    service = client.app.state.prediction_service
    frame = pd.DataFrame([features], columns=FEATURES)
    transformed = service.pipeline[:-1].transform(frame)
    classifier = service.explainer.classifier
    class_index = list(classifier.classes_).index(result["prediction"])
    shap_result = service.explainer.explainer(transformed)
    all_impacts = shap_result.values[0, :, class_index]
    assert shap_result.base_values[0, class_index] + all_impacts.sum() == pytest.approx(
        classifier.decision_function(transformed)[0, class_index]
    )
    for explanation in explanations:
        feature = explanation["feature"]
        contribution = explanation["impact"]
        assert explanation["value"] == features[feature]
        assert contribution == pytest.approx(all_impacts[FEATURES.index(feature)])
        assert explanation["direction"] == ("increases" if contribution > 0 else "decreases" if contribution < 0 else "neutral")
    assert [abs(item["impact"]) for item in explanations] == sorted(abs(all_impacts), reverse=True)[:5]


def test_explanation_fallback_when_shap_fails(client, features, monkeypatch):
    def fail(_):
        raise RuntimeError("simulated SHAP failure")

    service = client.app.state.prediction_service
    original = client.post("/predict", json=features).json()
    monkeypatch.setattr(service.explainer, "explainer", fail)
    response = client.post("/predict", json=features)
    assert response.status_code == 200
    result = response.json()
    assert result["explanation_method"] == "model_coefficients"
    assert len(result["explanations"]) == 5
    assert result["probabilities"] == original["probabilities"]
    for item, reference in zip(result["explanations"], original["explanations"], strict=True):
        assert item["feature"] == reference["feature"]
        assert item["impact"] == pytest.approx(reference["impact"])


def test_explanation_fallback_when_shap_cannot_initialize(artifact_path, features, monkeypatch):
    monkeypatch.setitem(sys.modules, "shap", None)
    with TestClient(create_app(Settings(artifact=artifact_path)), base_url="http://localhost") as client:
        assert client.get("/health").json()["explanation_method"] == "model_coefficients"
        assert client.post("/predict", json=features).json()["explanation_method"] == "model_coefficients"
