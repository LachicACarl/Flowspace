from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Query, Response, status

from app.schemas.attachment import AttachmentPresignRequest, AttachmentPresignResponse, AttachmentResponse
from app.schemas.auth import AuthResponse, ForgotPasswordRequest, LoginRequest, RegisterRequest, RegistrationResponse
from app.schemas.block import BlocksReplace, BlocksResponse
from app.schemas.common import ErrorResponse, ListResponse, MessageResponse
from app.schemas.database import DatabaseCreate, DatabaseResponse, DatabaseRowCreate, DatabaseRowResponse, DatabaseUpdate
from app.schemas.page import PageCreate, PageResponse, PageUpdate
from app.schemas.search import SearchResponse, SearchResult
from app.schemas.task import TaskCreate, TaskResponse, TaskUpdate
from app.schemas.user import UserResponse, UserStatusUpdate, UserUpdate
from app.schemas.workspace import WorkspaceCreate, WorkspaceResponse, WorkspaceUpdate

router = APIRouter(responses={422: {"model": ErrorResponse, "description": "Request validation failed"}})

def timestamp() -> str:
    return datetime.now(timezone.utc).isoformat()

def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid4().hex[:8]}"

def require_record(records: list[dict[str, Any]], record_id: str, resource: str) -> dict[str, Any]:
    record = next((item for item in records if item["id"] == record_id), None)
    if record is None:
        raise HTTPException(status_code=404, detail=f"{resource} '{record_id}' was not found in demo data")
    return record

def list_response(records: list[dict[str, Any]]) -> dict[str, Any]:
    return {"items": records, "total": len(records), "demo": True}

users: list[dict[str, Any]] = [{"id": "usr_demo_1", "name": "Maya Chen", "email": "maya@flowspace.demo", "role": "Super Admin", "status": "Active", "created_at": "2025-01-12T09:00:00Z", "last_active": "Just now"}]
workspaces: list[dict[str, Any]] = [{"id": "ws_demo", "name": "Maya's workspace", "owner_id": "usr_demo_1", "created_at": "2025-01-12T09:00:00Z"}]
pages: list[dict[str, Any]] = [
    {"id": "pg_launch", "title": "Product launch plan", "icon": "rocket", "workspace_id": "ws_demo", "updated_at": timestamp()},
    {"id": "pg_brand", "title": "Brand voice & tone", "icon": "sparkles", "workspace_id": "ws_demo", "updated_at": timestamp()},
]
tasks: list[dict[str, Any]] = [
    {"id": "task_1", "title": "Review homepage concepts", "status": "In progress", "priority": "High", "due_date": "2026-12-01"},
    {"id": "task_2", "title": "Send notes to the team", "status": "Todo", "priority": "Medium", "due_date": "2026-12-01"},
]
databases: list[dict[str, Any]] = [{"id": "db_content", "name": "Content calendar", "workspace_id": "ws_demo", "row_count": 2}]
blocks_by_page: dict[str, list[dict[str, Any]]] = {"pg_launch": [
    {"id": "blk_1", "type": "heading", "content": {"text": "Product launch plan"}},
    {"id": "blk_2", "type": "paragraph", "content": {"text": "A calm place to bring launch work together."}},
]}
rows_by_database: dict[str, list[dict[str, Any]]] = {"db_content": [
    {"id": "row_1", "properties": {"Name": "Spring launch campaign", "Status": "In progress", "Owner": "Maya Chen"}},
    {"id": "row_2", "properties": {"Name": "Customer interviews", "Status": "Planned", "Owner": "Jordan Lee"}},
]}

@router.get("/health", tags=["Health"], response_model=MessageResponse)
def health() -> dict[str, Any]:
    return {"message": "Flowspace API is healthy. This is a mock API.", "demo": True}

@router.post("/auth/register", status_code=status.HTTP_201_CREATED, tags=["Authentication"], response_model=RegistrationResponse)
def register(payload: RegisterRequest) -> dict[str, Any]:
    mock_user = {"id": new_id("usr"), "name": payload.name, "email": payload.email, "role": "Viewer", "status": "Active", "created_at": timestamp(), "demo": True}
    return {"user": mock_user, "message": "Demo response only; no account was created.", "demo": True}

@router.post("/auth/login", tags=["Authentication"], response_model=AuthResponse)
def login(_payload: LoginRequest) -> dict[str, Any]:
    return {"access_token": "demo-token-not-for-authentication", "token_type": "bearer", "user": users[0], "demo": True}

@router.post("/auth/logout", tags=["Authentication"], response_model=MessageResponse)
def logout() -> dict[str, Any]:
    return {"message": "Demo response only; no session was changed.", "demo": True}

@router.post("/auth/forgot-password", tags=["Authentication"], response_model=MessageResponse)
def forgot_password(_payload: ForgotPasswordRequest) -> dict[str, Any]:
    return {"message": "Demo response only; no reset message was sent.", "demo": True}

@router.get("/auth/me", tags=["Authentication"], response_model=UserResponse)
def current_user() -> dict[str, Any]:
    return {**users[0], "demo": True}

@router.get("/users", tags=["Users"], response_model=ListResponse[UserResponse])
def get_users() -> dict[str, Any]:
    return list_response(users)

@router.get("/users/{user_id}", tags=["Users"], response_model=UserResponse, responses={404: {"model": ErrorResponse}})
def get_user(user_id: str) -> dict[str, Any]:
    return {**require_record(users, user_id, "User"), "demo": True}

@router.patch("/users/{user_id}", tags=["Users"], response_model=UserResponse, responses={404: {"model": ErrorResponse}})
def patch_user(user_id: str, payload: UserUpdate) -> dict[str, Any]:
    return {**require_record(users, user_id, "User"), **payload.model_dump(exclude_none=True), "demo": True}

@router.patch("/users/{user_id}/status", tags=["Users"], response_model=UserResponse, responses={404: {"model": ErrorResponse}})
def update_user_status(user_id: str, payload: UserStatusUpdate) -> dict[str, Any]:
    return {**require_record(users, user_id, "User"), "status": payload.status, "demo": True}

@router.get("/workspaces", tags=["Workspaces"], response_model=ListResponse[WorkspaceResponse])
def get_workspaces() -> dict[str, Any]:
    return list_response(workspaces)

@router.post("/workspaces", status_code=status.HTTP_201_CREATED, tags=["Workspaces"], response_model=WorkspaceResponse)
def create_workspace(payload: WorkspaceCreate) -> dict[str, Any]:
    return {"id": new_id("ws"), "name": payload.name, "owner_id": users[0]["id"], "created_at": timestamp(), "demo": True}

@router.get("/workspaces/{workspace_id}", tags=["Workspaces"], response_model=WorkspaceResponse, responses={404: {"model": ErrorResponse}})
def get_workspace(workspace_id: str) -> dict[str, Any]:
    return {**require_record(workspaces, workspace_id, "Workspace"), "demo": True}

@router.patch("/workspaces/{workspace_id}", tags=["Workspaces"], response_model=WorkspaceResponse, responses={404: {"model": ErrorResponse}})
def patch_workspace(workspace_id: str, payload: WorkspaceUpdate) -> dict[str, Any]:
    return {**require_record(workspaces, workspace_id, "Workspace"), **payload.model_dump(exclude_none=True), "demo": True}

@router.delete("/workspaces/{workspace_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Workspaces"], responses={404: {"model": ErrorResponse}})
def delete_workspace(workspace_id: str) -> Response:
    require_record(workspaces, workspace_id, "Workspace")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.get("/pages", tags=["Pages"], response_model=ListResponse[PageResponse])
def get_pages() -> dict[str, Any]:
    return list_response(pages)

@router.post("/pages", status_code=status.HTTP_201_CREATED, tags=["Pages"], response_model=PageResponse, responses={404: {"model": ErrorResponse}})
def create_page(payload: PageCreate) -> dict[str, Any]:
    require_record(workspaces, payload.workspace_id, "Workspace")
    return {"id": new_id("pg"), "title": payload.title, "icon": "page", "workspace_id": payload.workspace_id, "updated_at": timestamp(), "demo": True}

@router.get("/pages/{page_id}", tags=["Pages"], response_model=PageResponse, responses={404: {"model": ErrorResponse}})
def get_page(page_id: str) -> dict[str, Any]:
    return {**require_record(pages, page_id, "Page"), "demo": True}

@router.patch("/pages/{page_id}", tags=["Pages"], response_model=PageResponse, responses={404: {"model": ErrorResponse}})
def patch_page(page_id: str, payload: PageUpdate) -> dict[str, Any]:
    return {**require_record(pages, page_id, "Page"), **payload.model_dump(exclude_none=True), "updated_at": timestamp(), "demo": True}

@router.delete("/pages/{page_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Pages"], responses={404: {"model": ErrorResponse}})
def delete_page(page_id: str) -> Response:
    require_record(pages, page_id, "Page")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.get("/pages/{page_id}/blocks", tags=["Blocks"], response_model=BlocksResponse, responses={404: {"model": ErrorResponse}})
def get_blocks(page_id: str) -> dict[str, Any]:
    require_record(pages, page_id, "Page")
    return {"page_id": page_id, "blocks": blocks_by_page.get(page_id, []), "demo": True}

@router.put("/pages/{page_id}/blocks", tags=["Blocks"], response_model=BlocksResponse, responses={404: {"model": ErrorResponse}})
def replace_blocks(page_id: str, payload: BlocksReplace) -> dict[str, Any]:
    require_record(pages, page_id, "Page")
    return {"page_id": page_id, "blocks": payload.blocks, "updated_at": timestamp(), "demo": True}

@router.get("/databases", tags=["Databases"], response_model=ListResponse[DatabaseResponse])
def get_databases() -> dict[str, Any]:
    return list_response(databases)

@router.post("/databases", status_code=status.HTTP_201_CREATED, tags=["Databases"], response_model=DatabaseResponse, responses={404: {"model": ErrorResponse}})
def create_database(payload: DatabaseCreate) -> dict[str, Any]:
    require_record(workspaces, payload.workspace_id, "Workspace")
    return {"id": new_id("db"), "name": payload.name, "workspace_id": payload.workspace_id, "row_count": 0, "demo": True}

@router.get("/databases/{database_id}", tags=["Databases"], response_model=DatabaseResponse, responses={404: {"model": ErrorResponse}})
def get_database(database_id: str) -> dict[str, Any]:
    return {**require_record(databases, database_id, "Database"), "demo": True}

@router.patch("/databases/{database_id}", tags=["Databases"], response_model=DatabaseResponse, responses={404: {"model": ErrorResponse}})
def patch_database(database_id: str, payload: DatabaseUpdate) -> dict[str, Any]:
    return {**require_record(databases, database_id, "Database"), **payload.model_dump(exclude_none=True), "demo": True}

@router.delete("/databases/{database_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Databases"], responses={404: {"model": ErrorResponse}})
def delete_database(database_id: str) -> Response:
    require_record(databases, database_id, "Database")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.get("/databases/{database_id}/rows", tags=["Databases"], response_model=ListResponse[DatabaseRowResponse], responses={404: {"model": ErrorResponse}})
def get_rows(database_id: str) -> dict[str, Any]:
    require_record(databases, database_id, "Database")
    rows = [{**row, "database_id": database_id} for row in rows_by_database.get(database_id, [])]
    return list_response(rows)

@router.post("/databases/{database_id}/rows", status_code=status.HTTP_201_CREATED, tags=["Databases"], response_model=DatabaseRowResponse, responses={404: {"model": ErrorResponse}})
def create_row(database_id: str, payload: DatabaseRowCreate) -> dict[str, Any]:
    require_record(databases, database_id, "Database")
    return {"id": new_id("row"), "database_id": database_id, "properties": payload.properties, "demo": True}

@router.get("/tasks", tags=["Tasks"], response_model=ListResponse[TaskResponse])
def get_tasks() -> dict[str, Any]:
    return list_response(tasks)

@router.post("/tasks", status_code=status.HTTP_201_CREATED, tags=["Tasks"], response_model=TaskResponse)
def create_task(payload: TaskCreate) -> dict[str, Any]:
    return {"id": new_id("task"), **payload.model_dump(), "demo": True}

@router.get("/tasks/{task_id}", tags=["Tasks"], response_model=TaskResponse, responses={404: {"model": ErrorResponse}})
def get_task(task_id: str) -> dict[str, Any]:
    return {**require_record(tasks, task_id, "Task"), "demo": True}

@router.patch("/tasks/{task_id}", tags=["Tasks"], response_model=TaskResponse, responses={404: {"model": ErrorResponse}})
def patch_task(task_id: str, payload: TaskUpdate) -> dict[str, Any]:
    return {**require_record(tasks, task_id, "Task"), **payload.model_dump(exclude_none=True), "demo": True}

@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Tasks"], responses={404: {"model": ErrorResponse}})
def delete_task(task_id: str) -> Response:
    require_record(tasks, task_id, "Task")
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.get("/search", tags=["Search"], response_model=SearchResponse)
def search(q: str = Query(min_length=1, max_length=200)) -> dict[str, Any]:
    term = q.casefold()
    found = [SearchResult(type="page", id=p["id"], title=p["title"]).model_dump() for p in pages if term in p["title"].casefold()]
    found.extend(SearchResult(type="task", id=t["id"], title=t["title"]).model_dump() for t in tasks if term in t["title"].casefold())
    found.extend(SearchResult(type="database", id=d["id"], title=d["name"]).model_dump() for d in databases if term in d["name"].casefold())
    return {"query": q, "results": found, "demo": True}

@router.post("/attachments/presign", status_code=status.HTTP_201_CREATED, tags=["Attachments"], response_model=AttachmentPresignResponse)
def presign_attachment(_payload: AttachmentPresignRequest) -> dict[str, Any]:
    return {"attachment_id": new_id("att"), "upload_url": "https://example.invalid/demo-upload", "expires_in": 300, "demo": True}

@router.get("/attachments/{attachment_id}", tags=["Attachments"], response_model=AttachmentResponse)
def get_attachment(attachment_id: str) -> dict[str, Any]:
    return {"id": attachment_id, "filename": "demo-attachment.pdf", "content_type": "application/pdf", "size": 184320, "demo": True}
