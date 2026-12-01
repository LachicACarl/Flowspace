from pydantic import BaseModel
from typing import Any
class DatabaseCreate(BaseModel):
    name: str
    workspace_id: str = "ws_demo"
class DatabaseUpdate(BaseModel):
    name: str | None = None
class DatabaseRowCreate(BaseModel):
    properties: dict[str, Any] = {}
