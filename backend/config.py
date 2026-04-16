import os
from pydantic_settings import BaseSettings
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = str(BASE_DIR / "ai_content.db")

    # API Keys
    OPENAI_API_KEY: str = ""
    KIMI_API_KEY: str = ""
    DEEPSEEK_API_KEY: str = ""

    # AI Models
    DEFAULT_MODEL: str = "gpt-4o-mini"
    OPENAI_MODEL: str = "gpt-4o-mini"
    KIMI_MODEL: str = "moonshot-v1-8k"
    DEEPSEEK_MODEL: str = "deepseek-chat"

    # AI Base URLs
    OPENAI_BASE_URL: str = "https://api.openai.com/v1"
    KIMI_BASE_URL: str = "https://api.moonshot.cn/v1"
    DEEPSEEK_BASE_URL: str = "https://api.deepseek.com/v1"

    # CORS
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # App
    APP_NAME: str = "AI Content Platform API"
    DEBUG: bool = True

    class Config:
        env_file = BASE_DIR / ".env"
        env_file_encoding = "utf-8"


settings = Settings()
