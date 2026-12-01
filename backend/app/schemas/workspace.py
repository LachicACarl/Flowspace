from pydantic import BaseModel, Field
from app.schemas.common import DemoResponse

class WorkspaceCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)

class WorkspaceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)

class WorkspaceResponse(DemoResponse):
    id: str
    name: str
    owner_id: str
    created_at: str
