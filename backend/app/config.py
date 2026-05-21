from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
import os


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")

    app_name: str = "DISI Risk Manager API"
    version: str = "2.0.0"
    debug: bool = True

    database_url: str = "postgresql://disi:disi2026@postgres:5432/disi_risks"
    secret_key: str = "change-me-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    mfa_issuer: str = "DISI-UCAD"

    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = "noreply@disi.ucad.sn"

    upload_dir: str = "/app/uploads"


@lru_cache()
def get_settings():
    return Settings()
