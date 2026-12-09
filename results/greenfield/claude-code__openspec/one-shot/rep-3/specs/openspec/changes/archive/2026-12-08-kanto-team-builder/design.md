# Design

## Context

Greenfield: `/app` contains only OpenSpec scaffolding. Node 22 is installed. The frozen PokéAPI at `http://localhost:8000` exposes `/api/v2/pokemon/{id}`, `/api/v2/pokemon-species/{id}`, `/api/v2/type/{id|name}` and images under `/media/…` (artwork at `/media/sprites/pokemon/other/official-artwork/{id}.png`). There is no internet when the app runs, so `npm install` from a registry cannot be relied on. The requirements are in the specs. The visual direction comes from the PO wireframes in `/app/po-files/` (1280 px and 390 px).

## Goals / Non-Goals

**Goals:**
- Zero third-party runtime dependencies: start with `node` alone.
- One data load per browser session, so navigating between pages is instant.
- Type maths (multipliers, threats, coverage) and team-URL parsing as pure, unit-tested functions.

**Non-Goals:**
- Server-side rendering, accounts or server-side team storage.
- Moves, evolutions and historical (Gen I) type data.

## Decisions

### D1. Plain Node HTTP server + vanilla ES-module SPA (no framework, no build)
`server.js` uses `node:http` only. The client is native ES modules, HTML and CSS served as static files.
- *Why:* nothing to install offline, no build step, and the app is small enough (7 views).
- *Alternatives:* React/Vite or Next.js would need packages from npm and a build step, which is risky offline.

### D2. Server-built "Kanto bundle" at `/data/kanto.json`
On first request (and warmed at startup), the server fetches pokemon 1–151, species 1–151 and the 18 types from the local PokéAPI with bounded concurrency. It reduces them to one compact JSON document and caches it in memory:
- per Pokémon: `id, slug, name` (English species name), `genus`, `description` (last English flavor text, whitespace-normalised), `types` (current, slot order), `stats` (6 values), `height, weight, abilities [{name, hidden}]`, `art` (`/media/...` path).
- per type: `id, name`, and the current `damage_relations` (`double/half/no damage_to/from`), plus the Kanto Pokémon ids of that type.

`past_types` and `past_damage_relations` are dropped at this stage, so the client cannot use them by accident.
- *Why:* the Pokédex grid, search, type filter and team analysis need data on all 151 Pokémon. Making 300+ browser requests would be slow. One JSON document of about 150 KB is simple and fast.
- *Alternative:* fetch each Pokémon lazily in the browser. Rejected because the list needs every Pokémon's types and English name for filtering and searching.
- If the PokéAPI is unreachable, the build fails. The server answers 503, retries on the next request, and the client shows "Could not load Pokédex data" with a Retry button.

### D3. Same-origin media proxy
`/media/*` is streamed from `http://localhost:8000/media/*` with long cache headers. All image URLs in the bundle are rewritten to the relative `/media/...` path. The browser only ever talks to port 3000 (spec: offline data source).

### D4. History-API router with SPA fallback
The server returns `index.html` for any non-asset GET path, so deep links reload correctly. The client router maps the pathname to a view function: `/`, `/pokemon/:slug`, `/types/:type`, `/compare`, `/team`, `/team/analysis`, and otherwise not found. Internal `<a>` clicks are intercepted and go through `history.pushState`. Query state (Pokédex `q`/`types`, compare `left`/`right`) is written with `history.replaceState`.

### D5. Team store in `localStorage`
Key `kanto-team-builder:team` holds `{ name, ids: number[] }`. It is read on startup. Changes are written through a single `store` module that also notifies listeners, which update the header counter. `/team?ids=…` is parsed by a pure `parseTeamIds` function (ignore invalid/unknown numbers, deduplicate, cap at 6) and saved. The URL is then replaced with plain `/team`, so a later reload does not re-import a stale list over subsequent edits.

### D6. Pure type-maths module shared with tests
`public/js/logic.js` exports `multiplier(attackType, defTypes, typeIndex)`, `defenseGroups`, `teamDefenseTable`, `majorThreats` (Weak ≥ 2 and Weak > Resist, sorted by Weak desc then type order), `notCovered`, `formatMultiplier` (`4× 2× ½× ¼× 0×`, blank for 1×), `parseTeamIds` and `matchesSearch`. It has no DOM access, so `node --test` can import it directly.

### D7. Styling
One `styles.css` with CSS variables for the 18 PO type colours. The warm off-white background (#F4EFE8-ish), white rounded cards, bold condensed-feel headings and monospace eyebrow labels follow the wireframes. Grids use `auto-fill` with breakpoints: 5 columns at 1280 px, 2 at 390 px. The analysis table scrolls horizontally inside its card on narrow screens, so the page itself never scrolls sideways. Fonts are system font stacks only (no web-font download).

### D8. Display helpers
`#` plus a three-digit padded number. Ability names are title-cased from the slug (`solar-power` → `Solar Power`); the bundle fetches no ability endpoints. Types are capitalised. Height and weight are divided by 10 and shown with one decimal.

## Risks / Trade-offs

- [First bundle build takes ~1–3 s against the local API] → warm it at server start; the client shows a loading state.
- [Ability names title-cased from slugs may differ slightly from the official English name (e.g. hyphens)] → acceptable for Kanto abilities; it avoids 100+ extra requests.
- [`localStorage` unavailable (private mode)] → the store falls back to in-memory, so the app still works without persistence.
- [Clipboard API needs a secure context; `localhost` qualifies, other hosts may not] → fall back to selecting the URL in a read-only text field.

## Migration Plan

New app; nothing to migrate. Deploy = run `/app/start.sh` (`exec node /app/server.js`, `PORT` defaults to 3000).
