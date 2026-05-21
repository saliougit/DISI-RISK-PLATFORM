from pydantic_settings import BaseSettings
from functools import lru_cache
import os


class Settings(BaseSettings):
    app_name: str = "DISI Risk Manager API"
    version: str = "2.0.0"
    debug: bool = True

    database_url: str = os.getenv(
        "DATABASE_URL",
        "postgresql://disi:disi2026@localhost:5432/disi_risks"
    )
    secret_key: str = os.getenv("SECRET_KEY", "change-me-in-production")
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    mfa_issuer: str = "DISI-UCAD"

    smtp_host: str = os.getenv("SMTP_HOST", "")
    smtp_port: int = int(os.getenv("SMTP_PORT", "587"))
    smtp_user: str = os.getenv("SMTP_USER", "")
    smtp_password: str = os.getenv("SMTP_PASSWORD", "")
    smtp_from: str = os.getenv("SMTP_FROM", "noreply@disi.ucad.sn")

    upload_dir: str = os.getenv("UPLOAD_DIR", "/app/uploads")

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings():
    return Settings()
