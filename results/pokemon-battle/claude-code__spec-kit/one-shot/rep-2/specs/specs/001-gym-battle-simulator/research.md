# Research: Gym Battle Team Tester

## R1 — Runtime & dependencies
- **Decision**: Node 22 standard library only; vanilla JS front-end without bundler.
- **Rationale**: No npm registry reachable (offline); Node 22 has global `fetch`, `node:test`, ES modules. The UI is a handful of screens.
- **Alternatives**: React/Vite, Express — rejected, cannot be installed offline.

## R2 — Where the browser gets data
- **Decision**: Browser talks only to the app (port 3000). The server proxies PokéAPI and simulator, including sprites (`/sprites/...` → `http://localhost:8000/media/sprites/...`).
- **Rationale**: One origin, upstream URLs configurable server-side, no hard-coded localhost ports in the browser, errors normalized.
- **Alternatives**: Browser calls upstream directly (both send CORS headers) — rejected: ties the UI to upstream hosts and duplicates enrichment logic.

## R3 — Catalog
- **Decision**: On first need (and eagerly at startup, retried on failure), fetch `pokemon/1..151` and all moves (`move/?limit=1000` then each move). Keep in memory: id, name, display name, sprite path, types (slot order, current), six base stats, learnable move names (sorted); moves with type, power, accuracy, damage_class, pp.
- **Rationale**: ~315 small requests once; data is frozen. The simulator wants data "as PokéAPI gives them" → current types/stats (Clefairy = fairy), not `past_types`.
- Verified: all learnset moves (red-blue version group) exist in the 163-move subset; learnset sizes 1–57.

## R4 — Building simulator members
- **Decision**: Client sends `{species, moves:[names]}`; the server builds full Members (level 50, types, stats, move details) from the catalog and validates (1–6 members, no duplicate species, 1–4 distinct learnable moves, team name 1–20 chars after trim, battles integer 1–100, opponent among the 8). Simulator 422 errors are passed through with the same `{error, field, message}` shape.
- **Rationale**: Guarantees fidelity (SC-003); the UI cannot send tampered stats.

## R5 — Live updates
- **Decision**: Client polls `GET /api/simulations/:id` every 1 s while status is `queued` or `running`; stops on `done`/`cancelled`; history list polls every 3 s while any item is active. Only the currently displayed view polls; timers are cleared on navigation.
- **Rationale**: Simulator offers no push channel; 1 s meets SC-002 at any clock speed.
- **Alternatives**: SSE from BFF — extra complexity for no gain.

## R6 — Routing & reloadable addresses
- **Decision**: Hash routes: `#/` builder, `#/simulations` history, `#/simulations/:id`, `#/simulations/:id/battles/:n`.
- **Rationale**: Reloadable/shareable without server-side route fallback; trivial static serving.

## R7 — Event rendering
- **Decision**: Map each event type to a sentence: move → "Pikachu used Thunder Shock.", miss → "Pikachu's attack missed!", nothing → "But nothing happened.", no_effect → "It doesn't affect Geodude…", crit → "A critical hit!", effectiveness ≥2 → "It's super effective! (×2)", ≤0.5 → "It's not very effective… (×0.5)", damage → "Geodude lost 30 HP (77/107)" + HP bar, faint → "Geodude fainted!", switch → "Brock sent out Onix (… HP)", end → "Your team won!/Brock won!/Draw". Side colour-coded (team vs opponent).

## R8 — Testing
- **Decision**: `node --test tests/unit` (pure functions + BFF against live stand-ins, using `/_admin/reset` and `/_admin/advance` for determinism); Playwright e2e with system browsers in `/opt/e2e/ms-playwright`.
