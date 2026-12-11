import pandas as pd
import pytest

from backend.ml.model_loader import load_model
from backend.ml.synthetic_data import generate_dataset, write_dataset
from backend.ml.train import load_training_data
from backend.schemas import CLASSES, FEATURES


def test_load_trained_artifact(artifact_path):
    artifact = load_model(artifact_path)
    assert tuple(artifact["pipeline"].feature_names_in_) == FEATURES
    assert set(artifact["pipeline"].classes_) == set(CLASSES)
    assert artifact["background"].shape == (1, len(FEATURES))
    assert artifact["metadata"]["training"]["split_sizes"] == {"train": 3000, "validation": 1000, "test": 1000}


def test_saved_metadata_and_evaluation(client):
    metadata = client.get("/metadata").json()
    assert metadata["algorithm"] == "Logistic Regression"
    assert metadata["feature_names"] == list(FEATURES)
    assert metadata["class_names"] == list(CLASSES)
    assert metadata["dataset_source"]["rows"] == 5000
    test = client.get("/metrics").json()["test"]
    assert test["logistic_regression"]["macro_f1"] > test["majority_baseline"]["macro_f1"]
    assert sum(map(sum, test["logistic_regression"]["confusion_matrix"])) == 1000


def test_synthetic_generator_reproducibility():
    first = generate_dataset()
    pd.testing.assert_frame_equal(first, generate_dataset())
    assert len(first) == 5000
    assert set(first.support_priority) == set(CLASSES)


def test_generator_csv_is_identified_even_when_supplied_explicitly(tmp_path):
    source = write_dataset(tmp_path / "renamed.csv")
    _, metadata = load_training_data(source, synthetic=False)
    assert metadata["type"] == "synthetic"


def test_csv_quality_report_and_label_validation(tmp_path):
    source = tmp_path / "dataset.csv"
    data = generate_dataset(50)
    data.loc[0, "average_grade"] = float("nan")
    pd.concat([data, data.iloc[[1]]]).to_csv(source, index=False)
    cleaned, report = load_training_data(source, synthetic=False)
    assert len(cleaned) == 50
    assert report["duplicate_rows_removed"] == 1
    assert report["missing_by_feature"]["average_grade"] == 1

    data.loc[0, "support_priority"] = "UNKNOWN"
    data.to_csv(source, index=False)
    with pytest.raises(ValueError, match="support_priority must be supplied"):
        load_training_data(source, synthetic=False)
