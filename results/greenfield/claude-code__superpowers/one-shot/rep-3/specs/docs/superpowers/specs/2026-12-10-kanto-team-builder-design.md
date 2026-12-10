# Kanto Team Builder — Design

## Intent
Pokémon trainers plan a team for the Kanto region. They browse/search the original 151 Pokémon, open any for details and stats, explore type strengths/weaknesses, compare two Pokémon, and — above all — build a team of up to six and see at a glance which attacking types the team is weak to.

## Constraints
- Data source: frozen PokéAPI at `http://localhost:8000/api/v2/` (endpoints `pokemon`, `pokemon-species`, `type`); images at `http://localhost:8000/media/...`. No internet when the app is used.
- No npm registry access → **no dependencies**: Node 22 built-ins only on the server; vanilla HTML/CSS/JS (ES modules) in the browser. No web fonts (system font stack).
- App lives in `/app`; `/app/start.sh` starts it on port 3000.
- Type chart: **modern** — use only `types` and `damage_relations`. `past_types` and `past_damage_relations` are ignored everywhere.

## Goals / non-goals / anti-goals
- Goals: the six pages below, behaving exactly as specified; team persists across reloads; works at 1280px desktop and 390px mobile widths.
- Non-goals: moves, evolutions, Pokémon beyond #151, accounts, server-side storage, team reordering, clear-team button.
- Anti-goals: showing slugs instead of English names; using past type data; any request to the internet; extra copy or decoration from mockups that the spec doesn't ask for.

## Approaches (decided: B)
- A. Browser calls PokéAPI directly — 300+ requests for the Pokédex, slow, and requires the browser to reach `localhost:8000`. Rejected.
- **B. Node server preloads all data at startup and serves a single-page app** — chosen. Server fetches 151 pokemon + 151 species + 18 types once, builds one compact JSON (`/data.json`), proxies images under `/media/...`, and serves `index.html` for every app route (history routing, real URLs, reload-safe). All filtering and analysis runs client-side, instantly.
- C. Server-rendered HTML pages — interactive features (live search, pickers, team) would still need client JS; double work. Rejected.

## Architecture
- `server.js` (node:http): on start, fetch data with limited concurrency (retry on failure), normalise, keep in memory. Routes: `/data.json`, `/media/*` (proxy to :8000 with cache headers), static files from `public/`, everything else → `public/index.html`. Start listening immediately; `/data.json` waits until the data is loaded.
- Normalised record per Pokémon: `id, slug, name (species names, en), genus (en), flavor (last English flavor_text_entries entry, any \n/\f/\r runs → single space), height (dm), weight (hg), abilities [{slug, hidden}] in API order, stats {hp, attack, defense, special-attack, special-defense, speed}, types [in slot order], artwork (official-artwork front_default rewritten to a same-origin `/media/...` path)`.
- Types: per type, `double_damage_to, half_damage_to, no_damage_to, double_damage_from, half_damage_from, no_damage_from` (names only).
- Client: `public/app.js` router + page modules; pure logic in a separate module (`public/lib/logic.js`) so it can be unit-tested with `node --test`: formatting (number `#025`, name, type capitalise, ability title-case, metres/kilograms one decimal, multiplier labels), search/filter, defensive multipliers, team analysis, share-link parsing, team-state rules.
- Team state: `localStorage` key holding `{name, ids[]}`; nav counter updates on every change.

## Shared rules
- Nav on every page: `Pokédex` (`/`), `Compare` (`/compare`), `Team N/6` (`/team`); the active page is highlighted. Small brand mark + app title at left (see "Calls made").
- Names: always the English species name (`Mr. Mime`, `Nidoran♀`, `Farfetch'd`). Numbers `#` + 3 digits. Types capitalised, as coloured chips linking to `/types/<type>`, colours:
  normal #A8A77A, fire #EE8130, water #6390F0, electric #F7D02C, grass #7AC74C, ice #96D9D6, fighting #C22E28, poison #A33EA1, ground #E2BF65, flying #A98FF3, psychic #F95587, bug #A6B91A, rock #B6A136, ghost #735797, dragon #6F35FC, dark #705746, steel #B7B7CE, fairy #D685AD. Chip text dark or white for contrast.
- Abilities: slug → words capitalised (`lightning-rod` → `Lightning Rod`).
- Multipliers written `4×`, `2×`, `½×`, `¼×`, `0×`.
- Type order everywhere: normal, fighting, flying, poison, ground, rock, bug, ghost, steel, fire, water, grass, electric, psychic, ice, dragon, dark, fairy.
- Defensive multiplier of a Pokémon vs attacking type T = product over its types of (2 if T in `double_damage_from`, ½ if `half_damage_from`, 0 if `no_damage_from`, else 1).

## Pages

### Pokédex `/`
- All 151 in number order on one page, no pagination. Card: artwork, number, name, type chips; clicking the card opens `/pokemon/<slug>` (type chips still go to type pages).
- Search input, placeholder `Search by name or number`, filters as you type. Text → case-insensitive substring of the English name. Query of only digits, optionally prefixed `#` → exact number match (`25`, `025`, `#25` → Pikachu; `1` → Bulbasaur). Whitespace trimmed.
- Type filter: 18 toggle buttons; up to two selected; a Pokémon must have every selected type; selecting a third drops the oldest selection. Search and types combine.
- Counter above grid: `Showing X of 151`.
- No results: `No Pokémon match your search.` + `Clear filters` button (empties search and type selection).
- No add-to-team control here.

### Detail `/pokemon/<slug>`
- Slug = API name. Shows number, name as `h1`, genus, type chips, artwork, description, height `0.4 m`, weight `6.0 kg` (one decimal), abilities in API order with hidden one suffixed ` (hidden)`.
- Base stats: rows HP, Attack, Defense, Sp. Atk, Sp. Def, Speed — value + bar scaled to 255; then Total (sum).
- `Type defenses`: attacking types grouped under `4×`, `2×`, `½×`, `¼×`, `0×` in that order, empty groups hidden, 1× not shown.
- Prev/next links `#024 Arbok` / `#026 Raichu`; none before #001 or after #151.
- Buttons `Add to team` and `Compare` (→ `/compare?left=<slug>`). Add shows a message under the button: `<Name> joined your team.` / `<Name> is already in your team.` / `Your team is full (6/6).` (latter two add nothing).
- Unknown slug: `Pokémon not found` + link back to the Pokédex.

### Type `/types/<type>`
- Type name as `h1` in a banner of the type's colour.
- Attacking: `Super effective against` (2×), `Not very effective against` (½×), `No effect against` (0×). Defending: `Weak to`, `Resists`, `Immune to`. Lists in type order; empty → `None`.
- Kanto Pokémon of that type as cards (same as Pokédex cards), number order, with count `N Pokémon`. None → `No Kanto Pokémon has this type.`
- Unknown type (builder's call): `Type not found` + link back to the Pokédex.

### Compare `/compare?left=<slug>&right=<slug>`
- Two pickers (Left / Right) to choose by name search; choosing updates the URL (replaceState/pushState). A side without a valid choice shows `Choose a Pokémon`.
- Shows both artworks and names (with number + type chips), then a table: one row per stat (HP…Speed, Total) with both values; the higher value is highlighted and followed by the difference (`110 +20`); equal values: no highlight, no difference.
- Verdict above the table when both sides are chosen: `<Name> has the higher total (+N)` or `Same total`.
- Picker (builder's call): a text input with a filtered suggestion list (native `<input list>` + `<datalist>` of English names, or a custom listbox); comparing the same Pokémon on both sides is allowed.

### Team `/team`
- Up to 6 members in the order added, no duplicates.
- `Team name` field (labelled), default `My team`, max 20 characters (extra input truncated to first 20); persisted. (Builder's call: the page heading shows the team name, as in the mockup; empty name falls back to `My team` for the heading only.)
- Six slots: member slot = artwork, number, name, type chips, `Remove` button; empty slot = `Empty slot` linking to `/`. Counter `N/6`.
- Empty team: `Your team is empty.` + `Browse the Pokédex` link instead of the slots. `Team name` field and the `0/6` counter stay; `Share link` and `Analyse weaknesses` are hidden (builder's call). Opening `/team?ids=` with no valid numbers empties the team.
- `Share link` read-only field: `<origin>/team?ids=6,130,25` (team order).
- Opening `/team?ids=…` replaces the current team: invalid/unknown numbers ignored, repeats kept once, first 6 valid kept. The URL is then normalised to `/team` (builder's call) so a reload doesn't re-import.
- `Analyse weaknesses` link → `/team/analysis`.
- Persisted in `localStorage`, survives reload.

### Team analysis `/team/analysis`
- Table: one row per attacking type (all 18, type order); one column per member (header = name) showing the multiplier, blank for 1×; `Weak` column = count of members > 1×; `Resist` column = count of members < 1× (incl. 0×).
- `Major threats`: attacking types with Weak ≥ 2 and Weak > Resist, as type chips sorted by Weak desc then type order; none → `No major threats.`
- `Not covered`: defending types that none of the members' own types hits for 2× (union of `double_damage_to` over all members' types), as chips in type order; all covered → `Every type is covered.`
- Empty team: `Add Pokémon to your team to see its weaknesses.` with a link to the Pokédex (no table/sections).
- On mobile the table scrolls horizontally.

## Visual design
Mockups in `po-files/` (1280 and 390 widths) define the look: warm off-white background, white rounded cards with soft shadows, heavy tight-tracked headings, monospace small labels, pill type chips, dark pill for the active nav item, coloured banner on type pages, card grids (5 columns desktop → 2 mobile), two-column detail layout → single column on mobile. Only specified copy and elements are used; decorative extras in the mockups (e.g. `01 / 06` page indices, eyebrow taglines, subtitles) are not reproduced.

## Testing
- `node --test` unit tests for the pure logic (search rules, type filter with third-pick drop, multipliers, analysis Weak/Resist/threats/coverage, share-link parsing, team rules, formatting).
- Server smoke test: start, fetch `/`, `/data.json` (151 entries, correct names), a deep route, an image.
- Manual browser check of each page against the spec at both widths.

## Calls made (builder's decisions, for PO review)
- Header: Poké Ball mark + app title `Kanto Team Planner` at left, nav at right (stacked on mobile).
- Unknown type page: `Type not found` + link to the Pokédex. Other unknown routes: same "not found" treatment with a link to the Pokédex.
- Compare picker: text input with filtered suggestions; same Pokémon on both sides allowed; invalid slug in URL → that side shows `Choose a Pokémon`.
- `/team?ids=…` import normalises the URL to `/team` afterwards.
- Team heading shows the team name.
- Storage: `localStorage` key `kanto-team` = `{"name": string, "ids": number[]}`; corrupt data → reset to default.
- If PokéAPI is unreachable at startup, the server retries every few seconds; pages show a loading state until data is ready.
- Accessibility: semantic headings/labels, buttons are `<button>`, type toggles use `aria-pressed`, visible focus styles.
