"""Application configuration using Pydantic Settings."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # API Keys
    anthropic_api_key: str
    openai_api_key: str

    # Model Settings
    embedding_model: str = "text-embedding-3-large"
    generation_model: str = "claude-haiku-4-5-20251001"
    temperature: float = 0.3
    max_tokens: int = 1024

    # Retrieval Settings
    chunk_size: int = 600
    chunk_overlap: int = 100
    top_k_chunks: int = 5

    # Database Paths
    chroma_path: str = "./data/chroma"
    sqlite_path: str = "./data/metadata.db"

    # CORS Settings - comma-separated list of allowed origins, or "*" for all
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    class Config:
        env_file = ".env"


settings = Settings()
