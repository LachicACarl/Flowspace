from pydantic import BaseModel
class WorkspaceCreate(BaseModel):
    name: str
class WorkspaceUpdate(BaseModel):
    name: str | None = None
class WorkspaceResponse(BaseModel):
    id: str
    name: str
    owner_id: str
    created_at: str
