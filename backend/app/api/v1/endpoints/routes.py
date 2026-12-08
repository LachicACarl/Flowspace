from fastapi import APIRouter, HTTPException, status

router = APIRouter()


@router.get("/health", tags=["Health"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": "flowspace-api"}


# Deny all not-yet-implemented API operations. This prevents mock data and
# fabricated success responses from being mistaken for authenticated records.
@router.api_route(
    "/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    include_in_schema=False,
)
def unavailable_until_security_is_configured(path: str):
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="This operation is unavailable until real authentication, authorization, and persistent storage are configured.",
    )
