import logging

from fastapi import APIRouter, HTTPException, Request

from backend.schemas import HealthResponse, PredictionRequest, PredictionResponse, RuntimeMetadata

logger = logging.getLogger(__name__)
router = APIRouter()


def require_model(request: Request):
    service = request.app.state.prediction_service
    if service is None:
        raise HTTPException(503, "Model unavailable. Run npm run setup:all or npm run train:model, then restart the API.")
    return service


@router.get("/health", response_model=HealthResponse)
def health(request: Request):
    state = request.app.state
    service = state.prediction_service
    return HealthResponse(
        status="ok" if service else "degraded", model_available=service is not None,
        model_status=state.model_status,
        dataset_source_type=service.metadata.dataset_source.type if service else None,
        explanation_method=service.explainer.method if service else None,
        high_threshold=state.settings.high_threshold,
        trained_at=service.metadata.trained_at if service else None,
    )


@router.post("/predict", response_model=PredictionResponse, responses={503: {"description": "Model unavailable"}})
def predict(payload: PredictionRequest, request: Request):
    service = require_model(request)
    try:
        return service.predict(payload)
    except Exception as error:
        logger.error("Model prediction failed (%s)", type(error).__name__)
        raise HTTPException(500, "Prediction failed. Retry or check the backend status.") from None


@router.get("/metadata", response_model=RuntimeMetadata)
def metadata(request: Request):
    service = require_model(request)
    return RuntimeMetadata(
        **service.metadata.model_dump(),
        high_threshold=service.threshold,
        explanation_method=service.explainer.method,
    )


@router.get("/metrics")
def metrics(request: Request):
    require_model(request)
    return request.app.state.metrics
