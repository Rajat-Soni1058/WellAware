import os
from pathlib import Path
from tempfile import NamedTemporaryFile

import joblib
import numpy as np
from sklearn.pipeline import Pipeline

from backend.schemas import CLASSES, FEATURES, ModelMetadata

ARTIFACT_VERSION = 1


def load_model(path: Path) -> dict:
    # Joblib artifacts must be created locally or obtained from a trusted source.
    artifact = joblib.load(path)
    if artifact["version"] != ARTIFACT_VERSION:
        raise ValueError("Unsupported model artifact version")
    metadata = ModelMetadata.model_validate(artifact["metadata"])
    pipeline = artifact["pipeline"]
    background = artifact["background"]
    if (
        not isinstance(pipeline, Pipeline)
        or tuple(pipeline.feature_names_in_) != FEATURES
        or set(pipeline.classes_) != set(CLASSES)
        or tuple(metadata.feature_names) != FEATURES
        or tuple(metadata.class_names) != CLASSES
        or background.ndim != 2
        or background.shape[1] != len(FEATURES)
        or not len(background)
        or not np.isfinite(background).all()
        or not isinstance(artifact["metrics"], dict)
    ):
        raise ValueError("Invalid model artifact contents")
    return artifact


def save_model(path: Path, artifact: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, suffix=".joblib", delete=False) as handle:
        temporary = Path(handle.name)
    try:
        joblib.dump(artifact, temporary, compress=3)
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)
