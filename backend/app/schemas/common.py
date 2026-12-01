from typing import Any, Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")

class DemoResponse(BaseModel):
    demo: bool = True

class ListResponse(BaseModel, Generic[T]):
    items: list[T]
    total: int
    demo: bool = True

class ValidationIssue(BaseModel):
    location: list[str | int]
    message: str
    type: str

class ErrorResponse(BaseModel):
    detail: str
    errors: list[ValidationIssue] | None = None

class MessageResponse(DemoResponse):
    message: str
