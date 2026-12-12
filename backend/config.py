from pathlib import Path

from dotenv import dotenv_values
from pydantic import BaseModel, Field, SecretStr

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "backend" / "data"
DEFAULT_ARTIFACT = ROOT / "backend" / "artifacts" / "support_priority.joblib"
DEFAULT_ORIGINS = "http://127.0.0.1:5173,http://localhost:5173"


class Settings(BaseModel):
    high_threshold: float = Field(default=0.40, ge=0, le=1)
    artifact: Path = DEFAULT_ARTIFACT
    cors_origins: tuple[str, ...] = tuple(DEFAULT_ORIGINS.split(","))
    ai_url: str = ""
    ai_provider: str = "openai"
    ai_api_key: SecretStr = SecretStr("")
    ai_model: str = ""
    ai_timeout_seconds: float = Field(default=60, gt=0, le=60)

    @classmethod
    def from_env(cls):
        from os import environ

        config = {**dotenv_values(ROOT / ".env", interpolate=False), **environ}
        artifact = Path(config.get("WELLAWARE_MODEL_PATH") or DEFAULT_ARTIFACT)
        origins = (config.get("WELLAWARE_CORS_ORIGINS") or DEFAULT_ORIGINS).split(",")
        return cls(
            high_threshold=config.get("HIGH_THRESHOLD", "0.40"),
            artifact=ROOT / artifact,
            cors_origins=tuple(origin.strip() for origin in origins if origin.strip()),
            ai_url=str(config.get("AI_URL") or "").strip(),
            ai_provider=str(config.get("AI_PROVIDER") or "openai").strip().lower(),
            ai_api_key=str(config.get("AI_API_KEY") or "").strip(),
            ai_model=str(config.get("AI_MODEL") or "").strip(),
        )
