# Flowspace

A calm productivity workspace starter with a React/Vite frontend and a FastAPI mock API. The supplied blue mascot is used throughout the application. All editable workspace content is currently demonstration data held in browser memory; no database, Supabase authentication, or production account administration is connected.

## Frontend

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Demo sign in routes directly to the workspace. `VITE_USE_MOCKS=true` uses local mock services; `VITE_API_BASE_URL` sets the API URL.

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

BlockNote dependencies are included for the editor integration phase; the current editor uses a lightweight content-editable canvas to keep the first-run bundle and editing behavior simple.
