# App HTTP contract (port 3000)

| Method & path | Response |
|---|---|
| `GET /` and static files | SPA (`public/`) |
| `GET /api/health` | `200 {"ok":true}` |
| `GET /api/catalog` | `200 {"pokemon":[CatalogPokemon×151], "moves":{slug: CatalogMove}}`; `503 {"error":"catalog_unavailable","field":null,"message":...}` if PokéAPI fails (retried on next call) |
| `ANY /api/sim/<path>` | pass-through to `SIMULATOR_URL/<path>` (only `v1/...` paths); status + JSON body preserved; `502 {"error":"simulator_unreachable","field":null,"message":...}` when the simulator cannot be reached; `404` for non-`v1` paths |
| `GET /sprites/<path>` | pass-through to PokéAPI `/media/sprites/<path>` |

Used simulator routes: `GET v1/opponents`, `GET/POST v1/simulations`, `GET v1/simulations/{id}`,
`POST v1/simulations/{id}/cancel`, `GET v1/simulations/{id}/battles/{n}`.
