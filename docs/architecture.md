# Architecture notes

Flowspace is a demonstration application with a React/Vite frontend and FastAPI backend. Frontend API calls are centralized in `frontend/src/services/client.ts`; service modules define domain operations and `frontend/src/types/api.ts` describes backend response shapes. Set `VITE_USE_MOCKS=false` and configure `VITE_API_BASE_URL` to exercise the API. `VITE_*` values are public browser configuration and must not contain secrets.

The API is mounted at `/api/v1`. Request/response schemas are in `backend/app/schemas`, and route contracts are in `backend/app/api/v1/endpoints/routes.py`. Every endpoint is a stateless demonstration response, marked with `demo: true` where applicable. No endpoint persists changes or provides authentication/authorization. The frontend editor saves document drafts in local storage; task, database, and account interactions use in-memory demonstration state.

The Vite development and preview servers bind to `127.0.0.1`; their host allowlists are limited to localhost names. Backend CORS origins are controlled through backend configuration and credentials are disabled. For local setup and verification commands, see the root README and `docs/remediation-report.md`.
