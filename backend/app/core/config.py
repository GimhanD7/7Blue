"""
Configuration module for the FastAPI application.
Handles loading environment variables and centralizing app settings.
"""

# pyrefly: ignore [missing-import]
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    """
    Application settings, typically loaded from environment variables.
    """
    APP_NAME: str = "Nettovo API"
    
    # MySQL connection string format: mysql+pymysql://user:password@host/dbname
    # Update these with your DBeaver connection details
    DATABASE_URL: str = "mysql+pymysql://root:@localhost/nettovo_db"
    
    # JWT Settings
    # In a production environment, generate a strong random string and store it in an environment variable
    SECRET_KEY: str = "super_secret_key_change_this_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 7 days
    
    class Config:
        case_sensitive = True

# Instantiate settings so they can be imported across the application
settings = Settings()
