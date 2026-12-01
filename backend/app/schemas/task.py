from typing import Literal
from pydantic import BaseModel, Field
from app.schemas.common import DemoResponse

TaskStatus = Literal["Todo", "In progress", "Done"]
TaskPriority = Literal["Low", "Medium", "High"]

class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    status: TaskStatus = "Todo"
    priority: TaskPriority = "Medium"
    due_date: str | None = None

class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    due_date: str | None = None

class TaskResponse(DemoResponse):
    id: str
    title: str
    status: TaskStatus
    priority: TaskPriority
    due_date: str | None = None
