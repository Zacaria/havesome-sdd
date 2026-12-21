# Design

## Context

The repository is empty apart from OpenSpec scaffolding. Two local services are already running:

- **PokéAPI** (frozen Kanto subset) at `http://localhost:8000/api/v2/`. It serves `pokemon`, `pokemon-species`, `move` and `type` (lists take `limit`/`offset`; single items can be fetched by id or name), plus sprites under `/media/...`.
  - It has 151 Pokémon and 163 moves. Every learnset entry points to a move that exists, and the only version group is `red-blue`.
  - English names come from `pokemon-species/<id>.names` and `move/<id>.names` (language `en`).
  - Official artwork is at `sprites.other["official-artwork"].front_default`, an absolute `http://localhost:8000/media/...` URL.
- **Simulator** at `http://localhost:8100`, documented in `/opt/simulator/API.md`.
  - Its state lives in memory, and its clock can be sped up (`SIMULATOR_SPEED`) or moved forward (`/_admin/advance`). The UI must therefore never infer progress from wall-clock time, only from what the simulator reports.
  - Its error `message` fields are generic ("duplicate species."), so the app maps error codes to its own sentences.

Node 22 is available; there is no internet access, so no npm install at run time. Playwright and its browsers are installed in `/opt/e2e`.

## Goals / Non-Goals

**Goals:**
- No dependencies: the app runs with plain `node` from `/app/start.sh`.
- A single origin for the browser (port 3000), so the app works however the browser reaches it, even when it is not on the same machine as the services.
- Fast team building: load the catalog once and keep it cached.

**Non-Goals:**
- Storing simulations or battle logs (the simulator is the source of truth).
- Accounts, several saved teams, re-running or editing a team from a past simulation.
- Levels other than 50, Gen I types or stats, and moves outside red-blue.

## Decisions

1. **A Node `http` server with no framework** (`server/index.mjs`). It serves:
   - `/` and the SPA routes `/simulations`, `/simulations/<id>` and `/simulations/<id>/battles/<n>`, all of which return `public/index.html` (history fallback);
   - static assets from `public/`;
   - `/api/sim/*`, a transparent proxy to `http://localhost:8100/*` that forwards method, body and status (only `/v1/*` paths, so the browser cannot reach the admin routes);
   - `/media/*`, a proxy to the PokéAPI media for artwork;
   - `/api/catalog`, explained in the next decision.

   Service URLs are configurable through `POKEAPI_URL` and `SIMULATOR_URL`, with the given localhost defaults, and the port through `PORT` (default 3000).

   *Alternative:* having the browser call `localhost:8000/8100` directly, which CORS allows. It was rejected because it breaks whenever the browser is not on the same host, and because it would expose the admin routes.

2. **Catalog built on the server and cached in memory.** On first request, the server fetches the 151 `pokemon`, the 151 `pokemon-species` and the 163 `move` resources (with limited concurrency) and returns one compact JSON document:
   - `pokemon[]`: id, slug, English name, types, the six stats, artwork path, and learnset move slugs from `red-blue`;
   - `moves{slug → {name, type, power, accuracy, damage_class}}`.

   The result is kept in memory; a failed build is not cached, so a later request retries. The server starts the build at startup so the first page load is fast. The browser fetches `/api/catalog` once.

   *Alternative:* fetching per Pokémon from the browser. That is roughly 470 requests per visit and makes search slow.

3. **A vanilla-JS SPA with ES modules** (`public/app.js` plus modules) and a tiny router on `history.pushState`. Pure logic lives in browser-and-Node-compatible modules so it can be unit-tested with `node --test`:
   - `team.mjs`: add or remove members and moves, the readiness check, name truncation, and building the simulator payload;
   - `replay.mjs`: folding events into the per-turn field state, and rendering event sentences;
   - `format.mjs`: win rate, status labels and error-code messages.

4. **Team storage.** `localStorage["gym-sim.team"]` holds `{name, members:[{species, moves:[slug]}]}`. Types, stats and move details are always taken from the catalog when building the payload, which keeps them "as PokéAPI gives them". Entries for unknown species or moves are dropped on load.

5. **Polling.**
   - The simulation page polls `GET /api/sim/v1/simulations/<id>` every 1 s, which is under the 2 s requirement even with request latency. It stops on `done` or `cancelled`, and when the user leaves the page (the router cancels the page's timers).
   - The list page polls `GET /v1/simulations` every 1 s while any entry is queued or running.
   - A failed poll shows a non-blocking warning and keeps polling.

6. **Cancel.** `POST .../cancel`. A `409 not_cancellable` answer is not shown as an error: the page re-fetches the simulation and displays its real state.

7. **Replay state.** Starting from `start.team` and `start.opponent`, each `damage` event sets that side's `hp`; `faint` marks it fainted (HP 0); `switch` replaces the side's active Pokémon with the given hp and max_hp. The field for turn *k* is the state after applying turns 1..*k*. Species slugs map to English names and artwork through the catalog; moves map through `catalog.moves`, falling back to a title-cased slug. Sentences use "Your X" for the team and "<Leader>'s X" for the opponent. A `move` event sets the subject that later `miss`, `crit` and `effectiveness` lines refer to with "It".

8. **Tests.**
   - `node --test test/` runs the unit tests of the pure modules.
   - `test/e2e/*.spec.mjs` runs with Playwright from `/opt/e2e`, against the running app. The tests call the simulator's `/_admin/reset` and `/_admin/advance` directly so they are deterministic and fast.
   - `npm test` / `scripts/test-e2e.sh` wrap both.

## Risks / Trade-offs

- [Catalog build takes a few seconds at a cold start] → it is started when the server starts, and the UI shows "Loading Pokémon data…" until it is ready.
- [The simulator restarts and forgets simulations] → this is accepted by the PO. The pages show "not found" or an empty list cleanly.
- [Polling at 1 s with many open tabs] → the load is negligible for a local service, and polling stops when nothing is active.
- [The proxy hides the simulator's admin routes from the browser] → this is intentional. The tests call the simulator directly.

## Migration Plan

This is a new app; there is nothing to migrate. `/app/start.sh` runs `exec node server/index.mjs`. To roll back, stop the process.
