from fastapi.testclient import TestClient
import pytest

from backend.config import Settings
from backend.main import create_app
from backend.ml import train as training
from backend.ml.synthetic_data import write_dataset


@pytest.fixture(scope="session")
def artifact_path(tmp_path_factory):
    folder = tmp_path_factory.mktemp("wellaware-model")
    dataset = write_dataset(folder / "synthetic.csv")
    artifact = folder / "model.joblib"
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(training, "write_dataset", lambda: dataset)
        training.train(Settings(artifact=artifact))
    return artifact


@pytest.fixture
def client(artifact_path):
    with TestClient(create_app(Settings(artifact=artifact_path)), base_url="http://localhost") as client:
        yield client


@pytest.fixture
def features():
    return {
        "attendance_rate": 62, "attendance_change": -24, "assignment_completion": 55,
        "missed_assignments": 3, "average_grade": 68, "grade_change": -11, "late_submissions": 4,
        "engagement_score": 35, "engagement_change": -20, "classes_missed": 8,
    }
