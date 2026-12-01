# Flowspace

A calm productivity workspace starter with a React/Vite frontend and a FastAPI mock API. The supplied blue mascot is used throughout the application. All editable workspace content is currently demonstration data held in browser memory; no database, Supabase authentication, or production account administration is connected.

## Frontend

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The Vite dev and preview servers bind to loopback only. Demo sign in routes directly to the workspace. `VITE_USE_MOCKS=true` uses local mock services; `VITE_API_BASE_URL` sets the API URL. `VITE_*` values are bundled into browser code: never put secrets in frontend environment variables.

## API

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Swagger UI is at [http://localhost:8000/docs](http://localhost:8000/docs). Responses are examples only, not persisted.

## Modules

Dashboard, pages and editable document canvas, quick notes, favorites, recent pages, tasks (list/board), content database (table/board/list), global search (Ctrl/?+K), sign-in/register/reset UI, workspace navigation, theme toggle, and demonstration account administration.

## Structure

- `frontend/src/services`: centralized API client and domain service facades
- `frontend/src/pages`: module screens
- `backend/app/schemas`: typed request contracts
- `backend/app/api/v1/endpoints`: mock REST endpoint contracts
- `docs`: project notes

The document editor uses BlockNote. Documents and account changes remain demonstration-only; the editor stores drafts in browser local storage and does not send them to the backend.

## Development workflow

- `main` is the stable production branch.
- `feature/*` and `fix/*` branches hold isolated development work.
- Open a pull request to `main` for automated checks and independent review.
- Merge only after required checks pass, review is approved, and conversations are resolved.

See [repository branching and CI](docs/repository-branching-and-ci.md) for the workflow details.

## Verification

```powershell
cd frontend
npm audit
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
cd ../backend
python -m pytest -q
python -m compileall -q app tests
```

`npm run test:e2e` rebuilds and tests the production preview in installed Microsoft Edge. See [browser verification](docs/browser-verification.md), [bundle measurements](docs/bundle-optimization.md), and the proposed [authentication and persistence design](docs/auth-persistence-design.md). The editor production chunk is still large, and the API remains stateless demo data; passing these checks does not mean the app is production ready.
