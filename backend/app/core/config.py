from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import List


class Settings(BaseSettings):
    # App
    APP_NAME: str = "CamboScholar API"
    DEBUG: bool = False

    # Public sign-up. Students need no account, so it stays off unless enabled
    REGISTRATION_ENABLED: bool = False

    # Database
    DATABASE_URL: str = "postgresql+psycopg://postgres:password@localhost:5433/camboscholar"

    # JWT
    SECRET_KEY: str  # required, no default
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def validate_database_url(cls, v: str) -> str:
        # Ensure async-compatible URL if needed (kept sync for simplicity)
        return v

    @field_validator("SECRET_KEY")
    @classmethod
    def validate_secret_key(cls, v: str) -> str:
        # Values that have been published in this repository
        public = {"change-this-secret-key-in-production", "change-this-in-production"}
        if v in public or len(v.encode()) < 32:
            raise ValueError("SECRET_KEY must be a private random value of at least 32 bytes")
        return v

    class Config:
        env_file = ".env"
        case_sensitive = True
        # Keep rejected secrets out of error messages and logs
        hide_input_in_errors = True


settings = Settings()
