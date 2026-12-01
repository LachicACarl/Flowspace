from pydantic import BaseModel
from typing import Any
class MessageResponse(BaseModel):
    message: str
    demo: bool = True
class ErrorResponse(BaseModel):
    detail: str
class ListResponse(BaseModel):
    items: list[dict[str, Any]]
    total: int
    demo: bool = True
