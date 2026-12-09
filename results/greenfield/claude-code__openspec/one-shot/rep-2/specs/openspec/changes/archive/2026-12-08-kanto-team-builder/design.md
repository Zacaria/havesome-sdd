# Design

## Context

Greenfield: `/app` holds only OpenSpec scaffolding and the PO mockups (`po-files/*.png`, 1280 px and 390 px for Pokédex, detail, type, compare, team, analysis). The machine has Node 22 but no npm registry access, so no third-party packages can be installed. The frozen PokéAPI exposes only `pokemon`, `pokemon-species` and `type` (no `ability` endpoint, so ability labels are derived from slugs). Sprites are served from `http://localhost:8000/media/...` with CORS enabled.

## Goals / Non-Goals

**Goals:**
- Zero-dependency app that starts instantly with `start.sh`.
- Fast browsing: the Pokédex list, search and filter run client-side over a precomputed summary of all 151 Pokémon.
- Pure, unit-tested logic for type multipliers, search, filter, team parsing, analysis and formatting.

**Non-Goals:**
- Evolutions, moves, past-generation data, multiple teams, user accounts, server-side persistence.
- Image caching or proxying (images load from the API URLs as given).

## Decisions

1. **Node built-in `http` server + vanilla JS SPA.** `server.js` serves `public/` and a small JSON API; any other GET path returns `index.html` (History API routing). Alternatives (React/Vite, Express) need npm downloads that are unavailable.
2. **Server-side aggregation with in-memory cache.** On first request (and warmed at startup) the server fetches the 151 `pokemon`, 151 `pokemon-species` and 18 `type` resources (bounded concurrency, retry on failure; a failed load is not cached so a later request retries). It exposes:
   - `GET /api/pokemon` → summary list `[{id, name, types, stats, artwork}]`
   - `GET /api/pokemon/:id` → full detail (genus, description, height m, weight kg, abilities, stats, types, artwork)
   - `GET /api/types` → 18 types `[{id, name, damage: {doubleFrom, halfFrom, noneFrom, doubleTo, halfTo, noneTo}, pokemon: [ids ≤151]}]`
   This keeps the browser to 2–3 requests and normalises data (English names, flavour-text cleanup) in one tested place. The PokéAPI base URL is overridable with `POKEAPI_URL` for tests. Alternative: fetch PokéAPI directly from the browser — rejected because the list page would need 300+ requests.
3. **Shared pure logic module (`public/js/logic.js`, ES module)** used by the browser and imported by `node:test` tests: `multiplier(attackType, defTypes, types)`, `formatMultiplier`, `matchesQuery`, `toggleTypeFilter`, `parseTeamIds`, `analyseTeam`, `compareStats`. Type order is the API's type id order (normal…fairy).
4. **Routing**: `/`, `/pokemon/:id`, `/type/:name`, `/compare?left&right`, `/team?ids`, `/team/analysis`. Internal links are intercepted and use `history.pushState`; `popstate` re-renders.
5. **Team state** lives in `localStorage` key `kanto-team` as `{ids:[...], name}`. On `/team?ids=...` the parsed ids replace the stored team; the Team page then keeps its URL in sync via `history.replaceState`. Duplicates are disallowed: `addToTeam` returns a status (`added`/`duplicate`/`full`) that the detail page turns into a message under the unchanged "Add to team" button.
6. **Styling** follows the mockups: warm off-white background (#f4efe8), white rounded cards, near-black pill buttons, display headings with an accent dot (#e8735a), monospace eyebrow labels, standard type colours, CSS grid that collapses to one column under ~700 px; the analysis table scrolls horizontally inside its card on mobile. System font stacks only (no web fonts offline).
7. **Formatting**: height/weight shown as `(value/10).toFixed(1)` (`1.7 m`, `2.0 m`); abilities `solar-power` → `Solar Power`; description = last `en` flavour text with `[\n\f\r]` → space and whitespace runs collapsed.

## Risks / Trade-offs

- [First request waits for ~320 upstream fetches] → warm the cache at startup with concurrency 16; the local API answers in milliseconds.
- [PokéAPI down at startup] → load is retried on the next request; pages show an error message instead of blanking.
- [Ability names title-cased from slugs may differ from official spelling for rare cases] → acceptable; no ability endpoint exists offline.
- [Mockups show only the top of each page] → below-the-fold layout (detail stats/defenses cards, compare table, analysis table) is extrapolated from the visible card style.

## Migration Plan

None (new app). Rollback = stop the process.
