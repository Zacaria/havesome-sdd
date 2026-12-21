# Research: Gym Team Simulator

## R1 — Runtime & dependencies
- **Decision**: Node.js 22 with built-ins only; vanilla JS SPA, no build step.
- **Rationale**: No internet access, so no npm packages can be installed; Node 22 is present and has `fetch` and `node:test`.
- **Alternatives**: React/Vite (needs npm install, rejected), Python stdlib server (fine but Node is shared with the simulator's stack).

## R2 — Browser access to upstream services
- **Decision**: The app server relays everything (`/api/...`, `/sprites/...`); the browser only talks to port 3000.
- **Rationale**: Ports 8000/8100 are `localhost` of the server machine and may not be reachable from the browser; one origin simplifies errors and offline guarantees.
- **Alternatives**: Calling the services directly from the browser (CORS allows it for the simulator), rejected for reachability.

## R3 — Catalogue construction
- **Decision**: On startup (and lazily on first request), fetch `/pokemon/?limit=151`, each `/pokemon/{id}`, each `/pokemon-species/{id}` (English name), and every move referenced in a `red-blue` version-group detail (`/move/{name}`: English name, type, power, accuracy, damage class). Cache in memory; limited concurrency (8). Retry on failure next request.
- **Rationale**: ~470 local requests take well under a few seconds; one cached JSON makes the builder instant.
- **Types/stats**: current `types` (slot order) and `stats[].base_stat`, not `past_types` (PO decision).
- **Learnable moves**: every move whose `version_group_details` includes `red-blue`, any learn method (PO decision).

## R4 — Live updates
- **Decision**: Poll `GET /api/simulations/:id` every 1 s while `queued`/`running`; stop when `done`/`cancelled`. History polls every 3 s when any entry is active.
- **Rationale**: The simulator has no push channel; its clock can be sped up or advanced, so the UI must reflect server state, never local timers.

## R5 — Level and battle count
- **Decision**: Level 50 for every member at submit; battles input 1–100, default 20.

## R6 — Names
- **Decision**: Use PokéAPI English names (`names[language=en]`) for species and moves; fall back to slug title-casing. Gym leader names from the simulator.

## R7 — Error handling
- **Decision**: Relay simulator errors unchanged (`{error, field, message}`) with status; upstream unreachable → `502 {"error":"upstream_unavailable", ...}`. The UI maps `field` like `team.members[2].moves` to the member card.
