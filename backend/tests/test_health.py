from fastapi.testclient import TestClient
import pytest

from backend.config import Settings
from backend.main import create_app


def test_health_and_swagger(client):
    response = client.get("/health")
    assert response.status_code == 200
    health = response.json()
    assert health["status"] == "ok"
    assert health["model_available"] is True
    assert health["model_status"] == "loaded"
    assert health["dataset_source_type"] == "synthetic"
    assert health["high_threshold"] == 0.40
    assert health["explanation_method"] == "shap"
    assert client.get("/docs").status_code == 200


@pytest.mark.parametrize("status", ["missing", "error"])
def test_unavailable_artifact(tmp_path, features, status):
    artifact = tmp_path / "model.joblib"
    if status == "error":
        artifact.write_bytes(b"invalid artifact")
    with TestClient(create_app(Settings(artifact=artifact)), base_url="http://localhost") as client:
        health = client.get("/health").json()
        assert health["status"] == "degraded"
        assert health["model_available"] is False
        assert health["model_status"] == status
        assert health["dataset_source_type"] is None
        for response in (client.post("/predict", json=features), client.get("/metrics"), client.get("/metadata")):
            assert response.status_code == 503
            assert "Model unavailable" in response.json()["detail"]


@pytest.mark.parametrize("host", ["http://127.0.0.1:5173", "http://localhost:5173"])
def test_allowed_browser_origin(client, host, features):
    headers = {"origin": host, "access-control-request-method": "POST", "access-control-request-headers": "content-type"}
    preflight = client.options("/predict", headers=headers)
    assert preflight.status_code == 200
    assert preflight.headers["access-control-allow-origin"] == host
    assert client.post("/predict", json=features, headers={"origin": host}).headers["access-control-allow-origin"] == host
    blocked = client.options("/predict", headers={**headers, "origin": "https://other.example"})
    assert blocked.status_code == 400
    assert "access-control-allow-origin" not in blocked.headers


def test_local_host_restriction(client):
    assert client.get("/health", headers={"Host": "other.example"}).status_code == 400
