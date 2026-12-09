# Server HTTP contract (port 3000)

| Method/Path | Response |
|---|---|
| GET `/data/bundle.json` | `{pokemon: PokemonSummary[151], types: TypeInfo[18]}` (sorted by id) |
| GET `/data/pokemon/:id` | `PokemonDetail` for 1–151; 404 `{error}` otherwise |
| GET `/media/*` | proxied from `http://localhost:8000/media/*` (passes status & content-type) |
| GET `/api/v2/*` | proxied raw PokéAPI (convenience) |
| GET static file under `public/` | file |
| GET any other path (no extension) | `public/index.html` (SPA fallback) |
Upstream unreachable → 502 `{error}`. Env: `PORT` (default 3000), `POKEAPI_BASE` (default `http://localhost:8000`).
