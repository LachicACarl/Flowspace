from pydantic import BaseModel
class TaskCreate(BaseModel):
    title: str
    status: str = "Todo"
    priority: str = "Medium"
    due_date: str | None = None
class TaskUpdate(BaseModel):
    title: str | None = None
    status: str | None = None
    priority: str | None = None
    due_date: str | None = None
