# Research: Gym Battle Team Tester

## R1 — Runtime and dependencies
- **Decision**: Node.js 22 with zero npm dependencies; vanilla JS front end.
- **Rationale**: Node 22 is installed; the npm registry is unreachable offline, so any dependency would have to be vendored. Built-in `http` + `fetch` are enough.
- **Alternatives**: Python stdlib server (fine but splits languages with the front end); React/Vite (needs registry).

## R2 — Move pool (FR-003)
- **Decision**: For each Pokémon, keep moves whose `version_group_details` contains `version_group.name == "red-blue"` (any `move_learn_method`). Sort by the move's English name (`names[language=en]`).
- **Findings**: All 151 Pokémon have ≥ 1 red-blue move (Ditto: only Transform). 163 distinct moves overall; all have an English name. 67 have `power: null` and/or `accuracy: null` (status moves, fixed-damage moves such as Dragon Rage, OHKO moves).
- **Alternatives**: red-blue+yellow (rejected by PO), all games (rejected by PO).

## R3 — Pokémon data
- **Decision**: Use `/pokemon/{1..151}` for `types` (current, slot order), `stats` (six base stats keyed by stat name) and `sprites.front_default`; use `/pokemon-species/{id}` for the English display name (e.g. "Mr. Mime", "Nidoran♀"). Ignore `past_types`/`past_stats` — the simulator wants today's data (Clefairy is Fairy).
- **Rationale**: matches simulator API ("as PokéAPI gives them").

## R4 — Catalog loading
- **Decision**: Server builds the catalog once (151 Pokémon + 151 species + 163 moves ≈ 465 local requests, concurrency 16), caches in memory, exposes it as one JSON document. On failure the error is returned (503) and the next request retries; a failure is never cached.
- **Rationale**: one request for the browser, instant search/filter client-side.

## R5 — Talking to the simulator
- **Decision**: Same-origin pass-through proxy `/api/sim/*` → `SIMULATOR_URL/*` (method, JSON body, status and body preserved). No admin routes exposed.
- **Rationale**: one origin, upstream host configurable; simulator errors (`{error, field, message}`) reach the UI untouched so they can be shown next to the right field. A connection failure becomes `502 {"error":"simulator_unreachable", ...}`.

## R6 — Following a running simulation
- **Decision**: Poll `GET /api/sim/v1/simulations/{id}` every 1 s while `queued`/`running`; stop on `done`/`cancelled` or when leaving the view. Always render exactly the returned state.
- **Rationale**: simulator offers no push channel; with a sped-up or advanced clock the response may jump straight to `done` — rendering the snapshot handles that.

## R7 — History
- **Decision**: History = `GET /v1/simulations` (simulator memory). Heading text: "All simulations from the simulator, newest first." The app stores nothing. Unknown id → "not found" view.

## R8 — Battle viewer
- **Decision**: Route `#/simulations/{id}/battles/{n}/turns/{t}`; one turn at a time; Previous/Next buttons disabled at turn 1 / last turn. Leads (`start`) shown above. Events converted to lines by a pure function (`events.js`).

## R9 — Team draft persistence
- **Decision**: `localStorage` key `gym-tester.draft` storing `{name, battles, opponent, members:[{species, moves:[names]}]}`; rehydrated against the catalog.

## R10 — Sprites
- **Decision**: `/sprites/*` proxied to `POKEAPI_URL` origin `/media/sprites/*`; missing image hides gracefully.
