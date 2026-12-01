from pydantic import BaseModel
class PageCreate(BaseModel):
    title: str
    workspace_id: str = "ws_demo"
    parent_id: str | None = None
class PageUpdate(BaseModel):
    title: str | None = None
    icon: str | None = None
class PageResponse(BaseModel):
    id: str
    title: str
    icon: str
    workspace_id: str
    updated_at: str
