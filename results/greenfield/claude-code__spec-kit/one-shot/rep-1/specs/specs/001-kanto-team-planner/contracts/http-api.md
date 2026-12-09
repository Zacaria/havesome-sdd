# HTTP contract (server on :3000)

| Method/Path | Response |
|---|---|
| `GET /api/dataset` | 200 `{ pokemon: Pokemon[151], types: Type[18] }` (see data-model). 503 `{error}` if the source is unavailable and there is no cache |
| `GET /api/health` | 200 `{ ok: true, ready: bool }` |
| `GET /media/*` | Proxied from `http://localhost:8000/media/*` (same content type); 404 passthrough |
| `GET /css/*`, `/js/*`, static | Files from `public/` |
| any other `GET` | `public/index.html` (SPA fallback) |
