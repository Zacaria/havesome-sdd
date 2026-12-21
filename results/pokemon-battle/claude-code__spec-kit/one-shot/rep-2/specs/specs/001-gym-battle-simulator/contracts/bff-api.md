# Contract: App HTTP API (port 3000)

All JSON. Errors: `{"error": code, "field": string|null, "message": string}`.
Upstream unreachable → `502 {"error":"simulator_unavailable"|"pokeapi_unavailable", ...}`.

| Method & path | Response |
|---|---|
| `GET /api/health` | `200 {"ok":true}` |
| `GET /api/pokemon` | `200 {"pokemon":[PokemonSummary ×151]}` ordered by id |
| `GET /api/moves` | `200 {"moves":{slug: Move}}` |
| `GET /api/opponents` | `200 {"opponents":[Opponent ×8]}` (simulator passthrough, + `displayName` on members not required) |
| `GET /api/simulations` | `200 {"simulations":[Simulation]}` newest first |
| `POST /api/simulations` | body `{"team":{"name","members":[{"species","moves":[slug]}]},"opponent","battles"}` → `201 Simulation`; `422` app validation (same codes/fields as simulator: `invalid_team_name`, `invalid_team`, `duplicate_species`, `invalid_member`, `invalid_moves`, `invalid_move`, `invalid_opponent`, `invalid_battles`) or simulator 422 passthrough |
| `GET /api/simulations/:id` | `200 Simulation` / `404 not_found` |
| `POST /api/simulations/:id/cancel` | `200 Simulation` / `409 not_cancellable` / `404 not_found` |
| `GET /api/simulations/:id/battles/:n` | `200 Battle` / `404 not_found` |
| `GET /sprites/*` | PNG proxied from `<pokeapi origin>/media/sprites/*` |
| `GET /*` | static files from `public/` (`/` → `index.html`) |
