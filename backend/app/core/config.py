from pydantic_settings import BaseSettings
from typing import List, Optional

class Settings(BaseSettings):
    GEMINI_API_KEY: str
    GROQ_API_KEY: Optional[str] = ""  # ADD THIS - Get from console.groq.com
    OPENROUTER_API_KEY: Optional[str] = ""  # ADD THIS - Optional, from openrouter.ai
    DATABASE_URL: str = "sqlite:///./love_stories.db"
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    SECRET_KEY: str = "supersecretkey123"
    FRONTEND_URL: str = "http://localhost:3000"

    class Config:
        env_file = ".env"

settings = Settings()