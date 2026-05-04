from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_env: str = "development"
    secret_key: str = "dev-secret-key"
    allowed_origins: list[str] = ["http://localhost:3000", "http://localhost:19006"]

    database_url: str = "postgresql+asyncpg://postgres:password@localhost:5432/travelapp"
    redis_url: str = "redis://localhost:6379"

    google_client_id: str = ""
    google_client_secret: str = ""
    apple_client_id: str = ""

    google_maps_api_key: str = ""
    mapbox_access_token: str = ""

    anthropic_api_key: str = ""
    claude_model: str = "claude-sonnet-4-6"

    google_places_api_key: str = ""
    openweathermap_api_key: str = ""
    tabelog_api_key: str = ""
    jalan_api_key: str = ""

    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 60 * 24  # 24時間
    jwt_refresh_token_expire_days: int = 30

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache
def get_settings() -> Settings:
    return Settings()
