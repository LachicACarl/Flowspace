from typing import Any
from pydantic import BaseModel, Field
from app.schemas.common import DemoResponse

class Block(BaseModel):
    id: str
    type: str = Field(min_length=1, max_length=64)
    content: dict[str, Any] = Field(default_factory=dict)

class BlocksReplace(BaseModel):
    blocks: list[Block] = Field(max_length=5000)

class BlocksResponse(DemoResponse):
    page_id: str
    blocks: list[Block]
    updated_at: str | None = None
