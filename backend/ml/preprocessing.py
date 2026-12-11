from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

SEED = 42
SOLVER = "newton-cg"
MAX_ITER = 1000
REGULARIZATION_C = 1.0


def build_pipeline() -> Pipeline:
    return Pipeline([
        ("imputer", SimpleImputer(strategy="median", keep_empty_features=True)),
        ("scaler", StandardScaler()),
        ("classifier", LogisticRegression(
            solver=SOLVER, max_iter=MAX_ITER, C=REGULARIZATION_C, random_state=SEED,
        )),
    ])
