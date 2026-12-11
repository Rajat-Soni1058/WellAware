"""Reproducible academic signals and rule-generated demonstration labels."""
import argparse
from pathlib import Path
from tempfile import NamedTemporaryFile

import numpy as np
import pandas as pd

from backend.config import DATA_DIR
from backend.ml.preprocessing import SEED
from backend.schemas import FEATURES

SYNTHETIC_CSV = DATA_DIR / "synthetic_students.csv"
TARGET = "support_priority"


def generate_dataset(rows: int = 5000, seed: int = SEED) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    strain = rng.normal(size=rows)
    recent_change = 0.6 * strain + rng.normal(0, 0.7, size=rows)

    def signal(center, effect, noise, low, high, factor):
        return np.clip(center - effect * factor + rng.normal(0, noise, size=rows), low, high).round(1)

    def count(mean, effect, maximum):
        rate = np.exp(np.clip(np.log(mean) + effect * strain, -4, 4))
        return rng.poisson(rate).clip(0, maximum)

    data = pd.DataFrame({
        "attendance_rate": signal(80, 9, 8, 0, 100, strain),
        "attendance_change": signal(-7, 7, 5, -40, 10, recent_change),
        "assignment_completion": signal(82, 11, 10, 0, 100, strain),
        "missed_assignments": count(1.3, 0.65, 10),
        "average_grade": signal(76, 6, 8, 0, 100, strain),
        "grade_change": signal(-4, 4, 4, -30, 10, recent_change),
        "late_submissions": count(1.4, 0.60, 10),
        "engagement_score": signal(70, 13, 10, 0, 100, strain),
        "engagement_change": signal(-7, 8, 6, -45, 10, recent_change),
        "classes_missed": count(2.7, 0.65, 15),
    }, columns=FEATURES)
    score = (
        (80 - data.attendance_rate) / 20 + (-7 - data.attendance_change) / 20
        + (82 - data.assignment_completion) / 18 + (data.missed_assignments - 1) / 4
        + (76 - data.average_grade) / 35 + (-4 - data.grade_change) / 25
        + (data.late_submissions - 1) / 6 + (70 - data.engagement_score) / 32
        + (-7 - data.engagement_change) / 25 + (data.classes_missed - 2) / 8
        + rng.normal(0, 1.05, size=rows)
    )
    data[TARGET] = np.select([score < -0.45, score >= 2.25], ["LOW", "HIGH"], default="MEDIUM")
    return data


def synthetic_csv_bytes() -> bytes:
    return generate_dataset().to_csv(index=False, lineterminator="\n").encode("utf-8")


def write_dataset(path: Path = SYNTHETIC_CSV) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, suffix=".csv", delete=False) as handle:
        temporary = Path(handle.name)
    try:
        temporary.write_bytes(synthetic_csv_bytes())
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)
    return path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=SYNTHETIC_CSV)
    print(write_dataset(parser.parse_args().output))
