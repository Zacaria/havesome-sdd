# Research: Kanto Team Planner

## R1 — Framework / dependencies
- **Decision**: Vanilla JS ES modules + Node built-in `http` server, zero npm dependencies.
- **Rationale**: npm registry is unreachable in this environment; app must run offline. Six views are small enough for a hand-rolled router and template-string rendering.
- **Alternatives**: React/Vite, Express — rejected (cannot install).

## R2 — Data access strategy
- **Decision**: Server aggregates `/api/v2/pokemon/{1..151}`, `/pokemon-species/{1..151}` (genus) and 18 `/type/{name}` into one `/data/bundle.json` (cached in memory and `.cache/bundle.json`). Detail view fetches `/data/pokemon/{id}` (server-composed: pokemon + species fields: genus, English flavor text, abilities).
- **Rationale**: The list needs types for all 151 (one request each); doing it once server-side makes search/filter instant and keeps the browser to 1 request. Same-origin avoids CORS/host issues (browser can't necessarily reach `localhost:8000` if accessed remotely).
- **Alternatives**: Browser calls PokéAPI directly (151 requests, host-coupled) — rejected.

## R3 — Images
- **Decision**: Official artwork `/media/sprites/pokemon/other/official-artwork/{id}.png`, proxied by the server at `/media/...`; fallback to `front_default` sprite then an inline SVG placeholder on error.
- **Rationale**: Mockups use official artwork; proxying keeps everything same-origin and offline.

## R4 — Type chart
- **Decision**: Use current `damage_relations` and `types` only. Multiplier(attack, defender types) = product over defender types of (2 if in double_damage_to, ½ if half_damage_to, 0 if no_damage_to, else 1).
- **Verified**: For the mockup team (Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax) → Major threats = [Rock]; Not covered = [Normal, Ghost, Electric, Psychic, Dragon, Dark] — matches mockups.

## R5 — "Not covered"
- **Decision**: attacking type T is covered if any member has a type A where T ∈ A.double_damage_to. Listed in canonical type order (PokéAPI id order).

## R6 — Persistence & sharing
- **Decision**: `localStorage["kanto-team"] = {name, ids[]}`. Share URL `${location.origin}/team?ids=6,130,25`. On load of `/team?ids=` → parse, keep valid unique ints 1–151 (max 6), replace team, then `history.replaceState` to `/team` so reloads don't re-apply.

## R7 — Fonts/visual
- **Decision**: System font stacks (`Inter, "Helvetica Neue", Arial, system-ui, sans-serif`; monospace for small labels). No web fonts (offline). Colours: background `#f4efe8`, ink `#17171b`, accent `#e8735a`; standard type palette.

## R8 — Name display
- **Decision**: Use English name from species `names` (gives "Mr. Mime", "Nidoran♀", "Farfetch’d"); fallback capitalised slug.
