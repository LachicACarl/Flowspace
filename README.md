# Flowspace

Flowspace is a React/Vite frontend and FastAPI API for a productivity workspace.

> **Security status: restricted development mode.** Hardcoded demo identities, fake authentication tokens, seeded account records, and simulated API success responses have been removed from the active application flow. Authentication and workspace data endpoints intentionally fail closed until a real identity provider, JWT verification, persistent database, and row-level authorization are configured.

## Frontend

```powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Set `VITE_API_BASE_URL` to the API URL. Values prefixed with `VITE_` are public browser configuration; never store secrets there.

## API

```powershell
cd backend
python -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The health endpoint is available at `/api/v1/health`. Authentication, user, workspace, page, task, database, search, and attachment operations return HTTP 503 until their real implementations are configured. This is intentional: no demo account or fabricated session should be used.

## Security implementation plan

1. Connect Supabase Auth and verify JWTs server-side.
2. Implement workspace membership and PostgreSQL RLS before exposing records.
3. Add private file storage and authorization-aware attachment handling.
4. Add security audit events, rate limiting, monitoring, and incident response.
5. Verify the complete flow with automated authentication, cross-workspace, and denial tests.

See `docs/auth-persistence-design.md` for the proposed target architecture.

## Verification

```powershell
cd frontend
npm ci
npm run lint
npm run typecheck
npm test
npm run build
cd ../backend
python -m pytest -q
python -m compileall -q app tests
``

Passing these checks does not by itself establish production readiness.
