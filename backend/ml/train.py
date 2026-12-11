"""Train and evaluate WellAware's multiclass support-priority model."""
import argparse
from datetime import datetime, timezone
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path

import numpy as np
import pandas as pd
import sklearn
from sklearn.dummy import DummyClassifier
from sklearn.model_selection import train_test_split

from backend.config import Settings
from backend.ml.evaluate import classify, evaluate
from backend.ml.model_loader import ARTIFACT_VERSION, load_model, save_model
from backend.ml.preprocessing import MAX_ITER, REGULARIZATION_C, SEED, SOLVER, build_pipeline
from backend.ml.synthetic_data import TARGET, synthetic_csv_bytes, write_dataset
from backend.schemas import CLASSES, FEATURES, ModelMetadata, StudentFeatures

SYNTHETIC_LIMITATIONS = (
    "Labels follow a noisy demonstration rule. Synthetic evaluation measures how well the model learns "
    "that rule and does not establish performance on real students."
)
GENUINE_LIMITATIONS = (
    "Evaluation describes this dataset and its supplied labels. Independent institutional validation "
    "is needed before any use with real students."
)


def load_training_data(path, synthetic):
    contents = path.read_bytes()
    synthetic = synthetic or contents == synthetic_csv_bytes()
    data = pd.read_csv(BytesIO(contents))
    required = [*FEATURES, TARGET]
    if missing := set(required).difference(data.columns):
        raise ValueError(f"Missing required columns: {', '.join(sorted(missing))}")

    original_rows = len(data)
    data = data.loc[:, required]
    dtypes = data.loc[:, list(FEATURES)].dtypes.astype(str).to_dict()
    for feature, field in StudentFeatures.model_json_schema()["properties"].items():
        try:
            column = pd.to_numeric(data[feature], errors="raise")
        except (ValueError, TypeError):
            raise ValueError(f"{feature} contains a non-numeric value") from None
        defined = column.dropna()
        low, high = field["minimum"], field["maximum"]
        if not np.isfinite(defined).all() or not defined.between(low, high).all():
            raise ValueError(f"{feature} must be between {low} and {high}")
        if field["type"] == "integer" and (defined % 1 != 0).any():
            raise ValueError(f"{feature} must contain whole numbers")
        if defined.empty:
            raise ValueError(f"{feature} has no observed values")
        data[feature] = column

    target = data[TARGET].astype("string").str.strip().str.upper()
    if target.isna().any() or not target.isin(CLASSES).all():
        raise ValueError("support_priority must be supplied for every row and be LOW, MEDIUM or HIGH")
    data[TARGET] = target
    data = data.drop_duplicates()
    if data.duplicated(subset=list(FEATURES)).any():
        raise ValueError("Identical feature vectors have conflicting labels")
    counts = data[TARGET].value_counts().reindex(CLASSES, fill_value=0)
    if (counts < 5).any():
        raise ValueError("Training requires at least five distinct records in each priority class")

    return data, {
        "type": "synthetic" if synthetic else "genuine",
        "name": "WellAware synthetic student generator" if synthetic else "User-supplied labelled CSV",
        "rows": len(data),
        "duplicate_rows_removed": original_rows - len(data),
        "missing_by_feature": data.loc[:, list(FEATURES)].isna().sum().to_dict(),
        "feature_dtypes": dtypes,
        "class_counts": counts.to_dict(),
        "sha256": sha256(contents).hexdigest(),
        "limitations": SYNTHETIC_LIMITATIONS if synthetic else GENUINE_LIMITATIONS,
    }


def train(settings: Settings, dataset: Path | None = None) -> dict:
    synthetic = dataset is None
    source = write_dataset() if synthetic else dataset
    data, provenance = load_training_data(source, synthetic)
    target = data.pop(TARGET)
    x_train, x_holdout, y_train, y_holdout = train_test_split(
        data, target, test_size=0.40, stratify=target, random_state=SEED,
    )
    x_validation, x_test, y_validation, y_test = train_test_split(
        x_holdout, y_holdout, test_size=0.50, stratify=y_holdout, random_state=SEED,
    )
    for name, labels in (("training", y_train), ("validation", y_validation), ("test", y_test)):
        if set(labels) != set(CLASSES):
            raise ValueError(f"The {name} split lacks a class. Supply more labelled examples in each class.")

    pipeline = build_pipeline().fit(x_train, y_train)
    baseline = DummyClassifier(strategy="most_frequent").fit(x_train, y_train)
    metrics = {
        "evaluation_threshold": settings.high_threshold,
        "class_order": list(CLASSES),
    }
    for split, features, labels in (
        ("validation", x_validation, y_validation),
        ("test", x_test, y_test),
    ):
        probabilities = pipeline.predict_proba(features)
        metrics[split] = {
            "logistic_regression": evaluate(labels, classify(probabilities, pipeline.classes_, settings.high_threshold)),
            "majority_baseline": evaluate(labels, baseline.predict(features)),
        }

    metadata = ModelMetadata(
        algorithm="Logistic Regression",
        feature_names=list(FEATURES),
        class_names=list(CLASSES),
        preprocessing=["SimpleImputer (median)", "StandardScaler"],
        dataset_source=provenance,
        uses_synthetic_data=synthetic,
        trained_at=datetime.now(timezone.utc),
        training={
            "seed": SEED,
            "split_sizes": {"train": len(x_train), "validation": len(x_validation), "test": len(x_test)},
            "solver": SOLVER,
            "max_iter": MAX_ITER,
            "regularization_c": REGULARIZATION_C,
            "class_weight": None,
            "sklearn_version": sklearn.__version__,
            "evaluation_threshold": settings.high_threshold,
        },
    )
    background = x_train.sample(n=min(100, len(x_train)), random_state=SEED)
    save_model(settings.artifact, {
        "version": ARTIFACT_VERSION,
        "pipeline": pipeline,
        "background": pipeline[:-1].transform(background).mean(axis=0, keepdims=True),
        "metadata": metadata.model_dump(mode="json"),
        "metrics": metrics,
    })
    return metrics


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dataset", type=Path, help="Use a genuine labelled CSV with the documented schema")
    parser.add_argument("--if-missing", action="store_true", help="Keep an existing compatible model artifact")
    args = parser.parse_args()
    try:
        settings = Settings.from_env()
        if args.if_missing and args.dataset is None and settings.artifact.exists():
            load_model(settings.artifact)
            print(f"Model already prepared at {settings.artifact}")
            return
        print(json.dumps(train(settings, args.dataset), indent=2))
        print(f"Saved model and evaluation to {settings.artifact}")
    except Exception as error:
        parser.exit(1, f"Training failed ({type(error).__name__}): {error}\n")


if __name__ == "__main__":
    main()
