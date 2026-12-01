from pydantic import BaseModel
from typing import Any
class Block(BaseModel):
    id: str
    type: str
    content: dict[str, Any] = {}
class BlocksReplace(BaseModel):
    blocks: list[Block]
