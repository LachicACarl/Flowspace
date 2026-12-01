from typing import Literal
from pydantic import BaseModel
from app.schemas.common import DemoResponse

class SearchResult(BaseModel):
    type: Literal["page", "task", "database"]
    id: str
    title: str

class SearchResponse(DemoResponse):
    query: str
    results: list[SearchResult]
