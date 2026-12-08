from fastapi import APIRouter, HTTPException, status

router = APIRouter()

@router.get("/health", tags=["Health"])
def health():
    return {"status": "ok", "service": "flowspace-api"}

# Authentication and data operations are intentionally unavailable until
# real Supabase Auth, JWT verification, persistence, and RLS are configured.
# Never return fabricated credentials or demonstration user/workspace records.
@router.api_route(
    "/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    include_in_schema=False,
)
def unavailable_until_security_is_configured(path: str):
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="This API operation is disabled until authentication and persistent storage are configured.",
    )
