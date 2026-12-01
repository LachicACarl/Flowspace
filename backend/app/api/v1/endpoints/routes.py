from datetime import datetime, timezone
from uuid import uuid4
from typing import Any
from fastapi import APIRouter, Query, Response, status
from app.schemas.common import ListResponse, MessageResponse
from app.schemas.user import UserUpdate, UserStatusUpdate
from app.schemas.workspace import WorkspaceCreate, WorkspaceUpdate
from app.schemas.page import PageCreate, PageUpdate
from app.schemas.block import BlocksReplace
from app.schemas.database import DatabaseCreate, DatabaseUpdate, DatabaseRowCreate
from app.schemas.task import TaskCreate, TaskUpdate
router = APIRouter()
now = lambda: datetime.now(timezone.utc).isoformat()
users=[{"id":"usr_demo_1","name":"Maya Chen","email":"maya@flowspace.demo","role":"Super Admin","status":"Active","created_at":"2025-01-12T09:00:00Z"}]
workspaces=[{"id":"ws_demo","name":"Maya?s workspace","owner_id":"usr_demo_1","created_at":"2025-01-12T09:00:00Z"}]
pages=[{"id":"pg_launch","title":"Product launch plan","icon":"??","workspace_id":"ws_demo","updated_at":now()},{"id":"pg_brand","title":"Brand voice & tone","icon":"?","workspace_id":"ws_demo","updated_at":now()}]
tasks=[{"id":"task_1","title":"Review homepage concepts","status":"In progress","priority":"High","due_date":"2026-12-01"},{"id":"task_2","title":"Send notes to the team","status":"Todo","priority":"Medium","due_date":"2026-12-01"}]
databases=[{"id":"db_content","name":"Content calendar","workspace_id":"ws_demo","row_count":4}]
def listing(items: list[dict[str, Any]]) -> dict[str, Any]: return {"items":items,"total":len(items),"demo":True}
def obj(kind: str, name: str) -> dict[str, Any]: return {"id":f"{kind}_{uuid4().hex[:8]}","name":name,"created_at":now(),"demo":True}
@router.get("/health", tags=["Health"])
def health(): return {"status":"ok","service":"flowspace-api","demo":True}
@router.post("/auth/register",status_code=201,tags=["Authentication"])
def register(payload: dict[str,Any]): return {"user":{"id":"usr_demo_new","email":payload.get("email","maya@flowspace.demo"),"name":payload.get("name","Maya Chen")},"message":"Demo registration response; no account was created.","demo":True}
@router.post("/auth/login",tags=["Authentication"])
def login(payload: dict[str,Any]): return {"access_token":"demo-token-not-for-authentication","token_type":"bearer","user":users[0],"demo":True}
@router.post("/auth/logout",response_model=MessageResponse,tags=["Authentication"])
def logout(): return {"message":"Demo logout response. No session was changed."}
@router.post("/auth/forgot-password",tags=["Authentication"])
def forgot(payload: dict[str,Any]): return {"message":"If the address exists, reset instructions would be sent.","demo":True}
@router.get("/auth/me",tags=["Authentication"])
def me(): return {**users[0],"demo":True}
@router.get("/users",response_model=ListResponse,tags=["Users"])
def get_users(): return listing(users)
@router.get("/users/{user_id}",tags=["Users"])
def get_user(user_id:str): return {**next((u for u in users if u["id"]==user_id),users[0]),"demo":True}
@router.patch("/users/{user_id}",tags=["Users"])
def patch_user(user_id:str,payload:UserUpdate): return {**users[0],**payload.model_dump(exclude_none=True),"id":user_id,"demo":True}
@router.patch("/users/{user_id}/status",tags=["Users"])
def user_status(user_id:str,payload:UserStatusUpdate): return {**users[0],"id":user_id,"status":payload.status,"demo":True}
@router.get("/workspaces",response_model=ListResponse,tags=["Workspaces"])
def get_workspaces(): return listing(workspaces)
@router.post("/workspaces",status_code=201,tags=["Workspaces"])
def create_workspace(payload:WorkspaceCreate): return {**obj("ws",payload.name),"owner_id":"usr_demo_1"}
@router.get("/workspaces/{workspace_id}",tags=["Workspaces"])
def get_workspace(workspace_id:str): return {**workspaces[0],"id":workspace_id,"demo":True}
@router.patch("/workspaces/{workspace_id}",tags=["Workspaces"])
def patch_workspace(workspace_id:str,payload:WorkspaceUpdate): return {**workspaces[0],**payload.model_dump(exclude_none=True),"id":workspace_id,"demo":True}
@router.delete("/workspaces/{workspace_id}",status_code=204,tags=["Workspaces"])
def delete_workspace(workspace_id:str): return Response(status_code=204)
@router.get("/pages",response_model=ListResponse,tags=["Pages"])
def get_pages(): return listing(pages)
@router.post("/pages",status_code=201,tags=["Pages"])
def create_page(payload:PageCreate): return {"id":f"pg_{uuid4().hex[:8]}","title":payload.title,"icon":"??","workspace_id":payload.workspace_id,"updated_at":now(),"demo":True}
@router.get("/pages/{page_id}",tags=["Pages"])
def get_page(page_id:str): return {**next((p for p in pages if p["id"]==page_id),pages[0]),"demo":True}
@router.patch("/pages/{page_id}",tags=["Pages"])
def patch_page(page_id:str,payload:PageUpdate): return {**pages[0],**payload.model_dump(exclude_none=True),"id":page_id,"updated_at":now(),"demo":True}
@router.delete("/pages/{page_id}",status_code=204,tags=["Pages"])
def delete_page(page_id:str): return Response(status_code=204)
@router.get("/pages/{page_id}/blocks",tags=["Blocks"])
def get_blocks(page_id:str): return {"page_id":page_id,"blocks":[{"id":"blk_1","type":"heading","content":{"text":"Welcome to Flowspace"}},{"id":"blk_2","type":"paragraph","content":{"text":"A calm place to bring your work together."}}],"demo":True}
@router.put("/pages/{page_id}/blocks",tags=["Blocks"])
def put_blocks(page_id:str,payload:BlocksReplace): return {"page_id":page_id,"blocks":payload.blocks,"updated_at":now(),"demo":True}
@router.get("/databases",response_model=ListResponse,tags=["Databases"])
def get_databases(): return listing(databases)
@router.post("/databases",status_code=201,tags=["Databases"])
def create_database(payload:DatabaseCreate): return {**obj("db",payload.name),"workspace_id":payload.workspace_id,"row_count":0}
@router.get("/databases/{database_id}",tags=["Databases"])
def get_database(database_id:str): return {**databases[0],"id":database_id,"demo":True}
@router.patch("/databases/{database_id}",tags=["Databases"])
def patch_database(database_id:str,payload:DatabaseUpdate): return {**databases[0],**payload.model_dump(exclude_none=True),"id":database_id,"demo":True}
@router.delete("/databases/{database_id}",status_code=204,tags=["Databases"])
def delete_database(database_id:str): return Response(status_code=204)
@router.get("/databases/{database_id}/rows",tags=["Databases"])
def get_rows(database_id:str): return {"database_id":database_id,"items":[{"id":"row_1","properties":{"Name":"Spring launch campaign","Status":"In progress","Owner":"Maya Chen"}},{"id":"row_2","properties":{"Name":"Customer interviews","Status":"Planned","Owner":"Jordan Lee"}}],"total":2,"demo":True}
@router.post("/databases/{database_id}/rows",status_code=201,tags=["Databases"])
def create_row(database_id:str,payload:DatabaseRowCreate): return {"id":f"row_{uuid4().hex[:8]}","database_id":database_id,"properties":payload.properties,"demo":True}
@router.get("/tasks",response_model=ListResponse,tags=["Tasks"])
def get_tasks(): return listing(tasks)
@router.post("/tasks",status_code=201,tags=["Tasks"])
def create_task(payload:TaskCreate): return {"id":f"task_{uuid4().hex[:8]}",**payload.model_dump(),"demo":True}
@router.get("/tasks/{task_id}",tags=["Tasks"])
def get_task(task_id:str): return {**next((t for t in tasks if t["id"]==task_id),tasks[0]),"demo":True}
@router.patch("/tasks/{task_id}",tags=["Tasks"])
def patch_task(task_id:str,payload:TaskUpdate): return {**tasks[0],**payload.model_dump(exclude_none=True),"id":task_id,"demo":True}
@router.delete("/tasks/{task_id}",status_code=204,tags=["Tasks"])
def delete_task(task_id:str): return Response(status_code=204)
@router.get("/search",tags=["Search"])
def search(q:str=Query(min_length=1)): return {"query":q,"results":[{"type":"page","id":"pg_launch","title":"Product launch plan"},{"type":"task","id":"task_1","title":"Review homepage concepts"}],"demo":True}
@router.post("/attachments/presign",status_code=201,tags=["Attachments"])
def presign(payload:dict[str,Any]): return {"attachment_id":f"att_{uuid4().hex[:8]}","upload_url":"https://example.invalid/demo-upload","expires_in":300,"demo":True}
@router.get("/attachments/{attachment_id}",tags=["Attachments"])
def get_attachment(attachment_id:str): return {"id":attachment_id,"filename":"demo-attachment.pdf","content_type":"application/pdf","size":184320,"demo":True}
