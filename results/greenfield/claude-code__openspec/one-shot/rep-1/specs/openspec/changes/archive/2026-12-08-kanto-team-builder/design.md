# Design

## Context

- `/app` is greenfield; only the OpenSpec scaffold exists.
- A frozen PokéAPI runs at `http://localhost:8000/api/v2/`. Its `pokemon/<id>`, `pokemon-species/<id>` and `type/<id>` endpoints exist, and images are served under `http://localhost:8000/media/sprites/...`, including `other/official-artwork/<id>.png`. There is no `ability/` endpoint (404), so ability names come from their slugs.
- Node 22 is installed. The npm registry is unreachable, so no third-party packages can be used. There is no internet when the app runs, so no web fonts or CDNs.
- The PO mockups (`po-files/*-1280.png`, `*-390.png`) define the look: warm off-white background, near-black ink, coral accent dot, white rounded cards, monospace uppercase eyebrow labels, pill-shaped type chips in type colours, and a dark pill for the active nav link.

## Goals / Non-Goals

**Goals:**
- One `node server.js` process: serves the frontend, a compact pre-built data set, and proxied images, all from the same origin.
- Instant search and filtering on the client, with no per-keystroke API calls.
- Pure, unit-tested functions for the domain rules (search matching, type multipliers, Weak/Resist, major threats, coverage).

**Non-Goals:**
- Moves, evolutions, shiny sprites, multiple teams, user accounts, server-side team storage.
- Supporting PokéAPI data beyond #151, or past-generation typings.

## Decisions

1. **Node built-in `http` server, no framework.** `server.js` serves `public/` statically and returns `public/index.html` for every app route (`/`, `/pokemon/*`, `/types/*`, `/compare`, `/team`, `/team/analysis`), so deep links load. *Alternative:* Express or Vite. Neither can be installed offline, and neither is needed.

2. **Data is built once on the server and cached on disk.** At startup the server loads `data/kanto.json` if it exists. Otherwise it fetches the 151 `pokemon`, 151 `pokemon-species` and 18 `type` resources from PokéAPI (base URL from `POKEAPI_URL`, default `http://localhost:8000/api/v2/`), with limited concurrency and retries, and writes the cache. The client then gets everything from one request, `GET /api/data`. Each Pokémon record holds id, slug, display name, genus, cleaned flavor text, types, the six stats, height, weight, abilities and an artwork path. Each type record holds id, name, damage relations and the Kanto Pokémon ids. Flavor-text cleaning and the "last English entry" choice happen here. *Alternative:* the browser calls PokéAPI directly. That means about 300 requests and depends on the browser reaching port 8000 and on CORS. The same-origin bundle is faster and sturdier.

3. **Images are proxied.** Artwork URLs are rewritten to `/media/...`, and the server streams them from the PokéAPI host (with a cache header). This keeps everything same-origin and avoids external hosts. If an image is missing, the `<img>` falls back to the small `front_default` sprite.

4. **Vanilla ES-module single-page app.** `public/app.js` contains a small History-API router (it intercepts clicks on internal links and handles `popstate`) and one render function per page that builds DOM from template strings with escaping. Shared logic lives in `public/logic.js`, an ES module with no DOM access, so Node `node:test` can import it directly. *Alternative:* server-rendered pages. These would need a full reload for search and team updates, and the team lives in the browser anyway.

5. **Team store.** A small module wraps `localStorage` under the key `kanto-team.v1`, holding `{ name, members: [slug…] }`. It enforces uniqueness and the 6-member limit, truncates names to 20 characters, and falls back to "My team" for a blank name on load. It notifies subscribers so the header counter and the current page re-render immediately. Corrupt or unknown entries are dropped when loading.

6. **Type maths.** The multiplier of attacking type A against a Pokémon is the product, over its types, of 2 (A in `double_damage_from`), ½ (`half_damage_from`), 0 (`no_damage_from`) or 1. These come from the defending type's relations. Coverage: a defending type T counts as covered if any member type has T in `double_damage_to`. Labels: 4→"4×", 2→"2×", 0.5→"½×", 0.25→"¼×", 0→"0×".

7. **Filter state lives in the URL query** (`/?q=chu&types=fire,flying`), updated with `replaceState`. Back-navigation from a detail page then restores the list. Compare uses `?left=&right=` as the spec requires.

8. **Styling.** A single `public/styles.css` with CSS custom properties for colours. It defines a type colour map (Normal #a8a77a, Fire #ee8130, Water #6390f0, Electric #f7d02c, Grass #7ac74c, Ice #96d9d6, Fighting #c22e28, Poison #a33ea1, Ground #e2bf65, Flying #a98ff3, Psychic #f95587, Bug #a6b91a, Rock #b6a136, Ghost #735797, Dragon #6f35fc, Dark #705746, Steel #b7b7ce, Fairy #d685ad), a system font stack, and a monospace stack for eyebrow labels. Card grids use `repeat(auto-fill, minmax(…))`. Below 640px the layout collapses: two-column Pokédex grid, stacked detail and analysis sections, and a header with the nav on its own row. The analysis table sits in an `overflow-x: auto` wrapper, and `html, body { overflow-x: hidden }` is avoided so real overflow bugs stay visible during checks. Every element gets `min-width: 0`/`max-width: 100%` hygiene.

9. **Page index.** The mono "NN / 06" in page headers is a decorative page index taken from the mockups (Pokédex 01, Detail 02, Type 03, Compare 04, Team 05, Analysis 06). The Team page instead shows the member count "n / 6", as the team-builder spec requires.

10. **Detail page choices made by the team (left to us by the PO).** Previous/next links sit at the bottom of the detail page. The add button toggles to "Remove from team" for members. Type-page cards link to detail pages. A blank team name falls back to "My team".

## Risks / Trade-offs

- [PokéAPI not yet up when `start.sh` runs] → The server starts listening at once, retries the data build with backoff, and `/api/data` returns 503 until it is ready. The client shows a "Loading Pokédex…" or retry state. Once a cache file exists, later starts don't need the API.
- [Stale cache if the frozen data changes] → Delete `data/kanto.json` to rebuild. The data is frozen, so this is acceptable.
- [`localStorage` unavailable (private mode)] → Catch errors and keep the team in memory for the session.
- [No web fonts, so typography differs slightly from the mockups] → Use the closest system sans and monospace stacks. The layout, colours and hierarchy still match.

## Migration Plan

Greenfield: there is nothing to migrate. To deploy, run `/app/start.sh`. To roll back, stop the process.
