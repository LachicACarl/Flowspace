from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.router import api_router
from app.core.config import settings
app = FastAPI(title=settings.app_name,version="0.1.0",description="Mock API contracts for the Flowspace productivity workspace. Responses are demonstrations and are not persisted.")
app.add_middleware(CORSMiddleware,allow_origins=settings.origins,allow_credentials=False,allow_methods=["GET","POST","PUT","PATCH","DELETE","OPTIONS"],allow_headers=["Content-Type","Authorization"])
app.include_router(api_router,prefix=settings.api_v1_prefix)
@app.get("/",include_in_schema=False)
def root(): return {"service":"flowspace-api","docs":"/docs","demo":True}
