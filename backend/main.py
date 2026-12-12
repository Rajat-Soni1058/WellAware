from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse

from backend.api.chat_routes import router as chat_router
from backend.api.routes import router
from backend.chat_schemas import ChatRequest
from backend.config import Settings
from backend.ml.model_loader import load_model
from backend.schemas import PredictionRequest
from backend.services.explanation_service import ExplanationService
from backend.services.prediction_service import PredictionService

logger = logging.getLogger(__name__)


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings.from_env()

    @asynccontextmanager
    async def lifespan(app):
        app.state.settings = settings
        app.state.prediction_service = None
        app.state.metrics = None
        try:
            artifact = load_model(settings.artifact)
            explainer = ExplanationService(artifact["pipeline"], artifact["background"])
            app.state.prediction_service = PredictionService(artifact, explainer, settings.high_threshold)
            app.state.metrics = artifact["metrics"]
            app.state.model_status = "loaded"
        except FileNotFoundError:
            app.state.model_status = "missing"
            logger.warning("No trained model. Run npm run setup:all, then restart the backend.")
        except Exception as error:
            app.state.model_status = "error"
            logger.error("Could not load the model (%s). Run npm run train:model and restart.", type(error).__name__)
        yield

    app = FastAPI(
        title="WellAware Support Priority API", version="1.0.0", lifespan=lifespan,
        description="Local demonstration API for human review of observable academic and engagement signals.",
    )
    app.add_middleware(
        CORSMiddleware, allow_origins=list(settings.cors_origins),
        allow_methods=["GET", "POST"], allow_headers=["Content-Type"],
    )
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])

    @app.exception_handler(RequestValidationError)
    async def validation_error(_request: Request, error: RequestValidationError):
        # Invalid field names and values can contain personal data. Echo only known fields.
        detail = []
        fields = {**PredictionRequest.model_fields, **ChatRequest.model_fields}
        for issue in error.errors():
            field = next((part for part in issue["loc"][1:] if part in fields), None)
            detail.append({
                "loc": ["body", field] if field else ["body"],
                "type": issue["type"],
                "msg": issue["msg"],
            })
        return JSONResponse(status_code=422, content={"detail": detail})

    app.include_router(router)
    app.include_router(chat_router)
    return app


app = create_app()
