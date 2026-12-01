from typing import Any
from pydantic import BaseModel, Field
from app.schemas.common import DemoResponse

class DatabaseCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    workspace_id: str = "ws_demo"

class DatabaseUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)

class DatabaseResponse(DemoResponse):
    id: str
    name: str
    workspace_id: str
    row_count: int

class DatabaseRowCreate(BaseModel):
    properties: dict[str, Any] = Field(default_factory=dict)

class DatabaseRowResponse(DemoResponse):
    id: str
    database_id: str
    properties: dict[str, Any]
