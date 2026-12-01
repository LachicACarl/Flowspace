from pydantic import BaseModel, Field
from app.schemas.common import DemoResponse

class PageCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    workspace_id: str = "ws_demo"
    parent_id: str | None = None

class PageUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    icon: str | None = Field(default=None, max_length=16)

class PageResponse(DemoResponse):
    id: str
    title: str
    icon: str
    workspace_id: str
    updated_at: str
