# App HTTP API (port 3000)

All JSON. Errors: `{"error","field","message"}`.

| Method | Path | Response |
|---|---|---|
| GET | `/api/catalog` | `200 {"species":[Species...151], "moves":{slug: Move}}` (503 `catalog_unavailable` if PokéAPI unreachable) |
| GET | `/api/opponents` | relay of simulator `GET /v1/opponents` |
| GET | `/api/simulations` | relay of `GET /v1/simulations` |
| POST | `/api/simulations` | body `{team:{name, members:[{species, moves:[slug]}]}, opponent, battles}`; server validates, expands members from the catalogue (level 50, types, stats, move details) and relays to `POST /v1/simulations`; `201` Simulation, or `422` error |
| GET | `/api/simulations/:id` | relay |
| POST | `/api/simulations/:id/cancel` | relay |
| GET | `/api/simulations/:id/battles/:n` | relay |
| GET | `/sprites/:id.png` | relay of PokéAPI sprite (cached) |
| GET | `/healthz` | `200 {"ok":true}` |

Upstream unreachable → `502 {"error":"upstream_unavailable","field":null,"message":"The battle simulator is not reachable."}`.
