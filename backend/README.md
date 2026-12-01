# Flowspace API

FastAPI contract scaffold. All endpoints return mock data; no database or authentication provider is connected. Responses are stateless examples and should not be used to store or protect real user information. Create handlers return 201, deletes return 204, validation errors return a consistent 422 response, and missing demo records return 404.

## Run

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open [http://localhost:8000/docs](http://localhost:8000/docs). API prefix: `/api/v1`. See `.env.example` for configuration.

Allowed browser origins are configured with `CORS_ORIGINS`; credentials are disabled. Frontend `VITE_*` settings are public and must not contain secrets. Run verification with `python -m pytest -q` and `python -m compileall -q app tests`.
