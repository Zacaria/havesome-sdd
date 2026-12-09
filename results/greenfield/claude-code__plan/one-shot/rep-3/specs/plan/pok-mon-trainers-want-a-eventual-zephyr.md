# Kanto Team Planner — draft plan (pending PO answers)

## Context
Empty repo (`/app`, only a scaffold commit). Build a web app for planning a Kanto team: browse/search 151 Pokémon, detail+stats, type strengths/weaknesses explorer, side-by-side compare, team builder (≤6) with team weakness summary. Data source: frozen PokéAPI at `http://localhost:8000/api/v2/` (pokemon 1–151, 18 types, sprites under `/media/sprites/...`, CORS `*`). No internet at runtime. `/app/start.sh` must serve on port 3000. Node 22 available.

## Findings from probing the API
- `/pokemon/?limit=151` → names only; per-Pokémon detail needed for types/stats.
- Types endpoint has `damage_relations` (modern) and `past_damage_relations` (e.g. Gen I ghost→psychic = 0x).
- Pokémon have `past_types` (Clefairy is fairy now, normal in Gen I).
- Sprites served locally (`front_default`, back, shiny).

## Proposed approach (tentative)
- Zero-dependency Node HTTP server (`server.js`) serving a static SPA from `/app/public` and proxying `/api/*` → `localhost:8000/api/v2/*` (plus `/media/*`), with in-memory cache. No npm install / no CDN (offline).
- Vanilla JS SPA with hash routing: `#/` list (search by name/number, filter by type), `#/pokemon/:id` detail, `#/types` + `#/types/:name`, `#/compare?a=&b=`, `#/team`.
- Team persisted in `localStorage`; add/remove from list, detail, and team page; max 6 enforced.
- Team weakness: for each of 18 attacking types, compute each member's multiplier (product over its types), show grid of members × attacking types, and highlight attacking types where weak-count > resist/immune-count.
- `start.sh`: `node /app/server.js` with PORT=3000.

## Verification
Run `start.sh`, curl pages/proxy, drive UI checks for each feature; unit-check multiplier math (e.g. Charizard 4x rock, Gengar 0x normal/fighting).

## Open questions for PO (see turn message)
