from typing import Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")

class ListResponse(BaseModel, Generic[T]):
    items: list[T]
    total: int

class ValidationIssue(BaseModel):
    location: list[str | int]
    message: str
    type: str

class ErrorResponse(BaseModel):
    detail: str
    errors: list[ValidationIssue] | None = None

class MessageResponse(BaseModel):
    message: str
