# Architecture notes

The Vite application isolates network calls in `src/services`. Set `VITE_USE_MOCKS=false` to use the FastAPI base URL configured with `VITE_API_BASE_URL`. API handlers return explicit demonstration payloads and do not write data. Domain schemas live separately from route definitions.
