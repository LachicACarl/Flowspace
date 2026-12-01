# Flowspace API

FastAPI contract scaffold. All endpoints return mock data; no database or authentication provider is connected.

## Run

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open [http://localhost:8000/docs](http://localhost:8000/docs). API prefix: `/api/v1`. See `.env.example` for configuration.
