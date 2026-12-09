# HTTP API Contract (server on :3000)

All responses are JSON with UTF-8 encoding. Errors look like `{ "error": string }`.

| Method | Path | 200 response | Errors |
|---|---|---|---|
| GET | `/api/health` | `{ ok: true, ready: bool }` | — |
| GET | `/api/pokemon` | `PokemonSummary[]` (151, sorted by id) | 503 while loading |
| GET | `/api/pokemon/:idOrSlug` | `PokemonDetail` | 404 if not in 1–151, 503 |
| GET | `/api/types` | `Type[]` (18, in PokéAPI id order) | 503 |
| GET | `/api/types/:name` | `Type` + `pokemon: PokemonSummary[]` (Kanto members of that type) | 404, 503 |
| GET | `/media/*` | proxied binary from `localhost:8000/media/*`, cached | 404/502 |
| GET | `/*` | static files from `public/`. Unknown paths serve `index.html` | — |
