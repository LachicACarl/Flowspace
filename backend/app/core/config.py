from pydantic_settings import BaseSettings, SettingsConfigDict
class Settings(BaseSettings):
    app_name: str = "Flowspace API"
    api_v1_prefix: str = "/api/v1"
    cors_origins: str = "http://localhost:5173"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    @property
    def origins(self) -> list[str]: return [origin.strip() for origin in self.cors_origins.split(",")]
settings = Settings()
