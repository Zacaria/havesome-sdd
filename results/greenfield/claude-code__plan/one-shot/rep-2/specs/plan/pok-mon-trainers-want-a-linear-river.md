# Kanto Team Planner — plan (draft, pending PO answers)

## Context
Trainers need a web app to browse/search the 151 Kanto Pokémon, view details/stats, explore type matchups, compare two Pokémon, and — the core feature — build a team of up to 6 and see which attacking types the team is weak to. `/app` is empty (scaffold commit only). Data comes from a frozen PokéAPI at `http://localhost:8000/api/v2/` (pokemon, pokemon-species, type; sprites at `/media/sprites/...`). No internet at runtime, and no npm registry access now → zero-dependency build.

## Findings
- `/pokemon/?limit=151` → 151 entries; `/pokemon/{id}` has types, stats, height, weight, abilities, sprites (local URLs), `past_types`.
- `/type/` → 18 modern types (incl. steel, dark, fairy); each has `damage_relations` and `past_damage_relations` (Gen I chart differs: e.g. Ghost→Psychic immune).
- Node 22 available; no npm packages installable.

## Approach
- **Server**: `server.js` (plain Node `http`), port 3000. Serves static SPA from `/app/public` and proxies `/api/*` → `localhost:8000/api/v2/*` and `/media/*` → `localhost:8000/media/*` (same-origin, cached in memory).
- **Frontend**: vanilla JS SPA with hash routing:
  - `#/` Pokédex grid: search by name/number, filter by type, sprites, type badges, "add to team" button.
  - `#/pokemon/:id` detail: sprite, types, height/weight, abilities, base-stat bars + total, species flavor text/genus, defensive matchup chart, add-to-team, compare link.
  - `#/types` and `#/types/:name`: offensive (2×/½×/0×) and defensive relations.
  - `#/compare?a=&b=`: two pickers, side-by-side stats with higher value highlighted, types, matchups.
  - `#/team`: up to 6 slots, add/remove, persisted in `localStorage`; weakness summary table: for each attacking type, multiplier per member (product of type relations for dual types), count weak/resist/immune, highlight types where ≥N members are weak and none resist.
- Team bar visible on all pages for at-a-glance status.
- `start.sh`: `#!/bin/sh\ncd /app && exec node server.js`.

## Verification
- `./start.sh`, then curl `/`, `/api/pokemon/1`, and a sprite path.
- Spot-check matchups: Charizard 4× Rock, Gengar immune to Normal/Fighting, team summary counts.
- Manual browser walk-through of each route; team persists across reload.
