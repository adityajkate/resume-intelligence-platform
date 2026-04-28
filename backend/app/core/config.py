from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = Field(default="Resume Intelligence API", validation_alias="APP_NAME")
    environment: str = Field(default="development", validation_alias="ENVIRONMENT")
    api_prefix: str = Field(default="/api", validation_alias="API_PREFIX")
    frontend_origin: str = Field(default="http://localhost:5173", validation_alias="FRONTEND_ORIGIN")

    nvidia_api_key: str = Field(default="", validation_alias="NVIDIA_API_KEY")
    nvidia_base_url: str = Field(default="https://integrate.api.nvidia.com/v1", validation_alias="NVIDIA_BASE_URL")
    primary_llm_model: str = Field(default="meta/llama-3.1-8b-instruct", validation_alias="PRIMARY_LLM_MODEL")
    fallback_llm_model: str = Field(default="mistralai/mistral-7b-instruct-v0.3", validation_alias="FALLBACK_LLM_MODEL")
    embedding_model: str = Field(default="nvidia/nv-embedqa-e5-v5", validation_alias="EMBEDDING_MODEL")
    llm_temperature: float = Field(default=0.2, validation_alias="LLM_TEMPERATURE")
    llm_max_tokens: int = Field(default=1800, validation_alias="LLM_MAX_TOKENS")

    max_upload_mb: int = Field(default=10, validation_alias="MAX_UPLOAD_MB")
    session_ttl_hours: int = Field(default=24, validation_alias="SESSION_TTL_HOURS")
    rate_limit_per_minute: int = Field(default=10, validation_alias="RATE_LIMIT_PER_MINUTE")

    jsearch_rapidapi_key: str = Field(default="", validation_alias="JSEARCH_RAPIDAPI_KEY")
    jsearch_rapidapi_host: str = Field(default="jsearch.p.rapidapi.com", validation_alias="JSEARCH_RAPIDAPI_HOST")
    adzuna_app_id: str = Field(default="", validation_alias="ADZUNA_APP_ID")
    adzuna_app_key: str = Field(default="", validation_alias="ADZUNA_APP_KEY")
    adzuna_country: str = Field(default="us", validation_alias="ADZUNA_COUNTRY")

    storage_dir: Path = Path("storage")
    upload_dir: Path = Path("storage/uploads")
    vector_dir: Path = Path("storage/vectors")

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024

    @property
    def limiter_rule(self) -> str:
        return f"{self.rate_limit_per_minute}/minute"

    def ensure_directories(self) -> None:
        self.storage_dir.mkdir(parents=True, exist_ok=True)
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        self.vector_dir.mkdir(parents=True, exist_ok=True)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    settings = Settings()
    settings.ensure_directories()
    return settings
