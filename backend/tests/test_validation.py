import pytest


def test_missing_feature(client, features):
    features.pop("average_grade")
    response = client.post("/predict", json=features)
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", "average_grade"]


@pytest.mark.parametrize(("field", "value"), [
    ("attendance_rate", 101), ("attendance_change", -41), ("missed_assignments", 1.5),
    ("classes_missed", -1), ("engagement_score", None), ("average_grade", True),
    ("assignment_completion", "70"), ("student_id", "Real Name"),
])
def test_invalid_features_are_rejected_without_echo(client, features, field, value):
    response = client.post("/predict", json={**features, field: value})
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", field]
    assert "input" not in response.json()["detail"][0]
    assert "Real Name" not in response.text


def test_reject_extra_fields_without_echo(client, features):
    response = client.post("/predict", json={**features, "a student name": "private@example.com"})
    assert response.status_code == 422
    assert "a student name" not in response.text
    assert "private@example.com" not in response.text


def test_reject_non_finite_json(client, features):
    import json

    response = client.post("/predict", content=json.dumps({**features, "average_grade": float("nan")}))
    assert response.status_code == 422
