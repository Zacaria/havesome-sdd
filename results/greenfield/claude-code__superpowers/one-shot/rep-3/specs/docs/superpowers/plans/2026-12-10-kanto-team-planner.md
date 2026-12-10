# Kanto Team Planner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A web app on port 3000 to browse the 151 Kanto Pokémon, view details/types, compare two, and build a 6-member team with a weakness analysis.

**Architecture:** A zero-dependency Node 22 server preloads all data from the local PokéAPI into one normalised JSON (`/data.json`), proxies images under `/media/*`, and serves a vanilla-JS single-page app (history routing) for all other paths. All UI logic that has rules lives in a pure ES module (`public/lib/logic.js`) unit-tested with `node --test`.

**Tech Stack:** Node 22 built-ins (`node:http`, `fetch`, `node:test`), vanilla HTML/CSS/ES modules. No npm packages (registry unreachable).

**Spec:** `docs/superpowers/specs/2026-12-10-kanto-team-builder-design.md` (read it — exact copy strings live there). Mockups: `po-files/*.png`.

## Global Constraints
- API base `http://localhost:8000/api/v2/` (override via env `POKEAPI` for tests); media base `http://localhost:8000/media/`. No internet requests anywhere.
- Use only `types` and `damage_relations`; never read `past_types` / `past_damage_relations`.
- `/app/start.sh` starts the app on port 3000 (`PORT` env overrides).
- Names: English species name, never slugs. Numbers `#` + 3 digits. Types capitalised chips linking `/types/<type>`.
- Type order: normal, fighting, flying, poison, ground, rock, bug, ghost, steel, fire, water, grass, electric, psychic, ice, dragon, dark, fairy.
- Multiplier labels: `4×`, `2×`, `½×`, `¼×`, `0×`.
- Type colours: normal #A8A77A, fire #EE8130, water #6390F0, electric #F7D02C, grass #7AC74C, ice #96D9D6, fighting #C22E28, poison #A33EA1, ground #E2BF65, flying #A98FF3, psychic #F95587, bug #A6B91A, rock #B6A136, ghost #735797, dragon #6F35FC, dark #705746, steel #B7B7CE, fairy #D685AD.
- All user-visible copy exactly as written in the spec. App title `Kanto Team Planner`.
- Commits: `git -c user.name=sdd -c user.email=<email> commit`, message ending with `Co-Authored-By: Claude Opus 5.5 <<email>>`.

## Review Focus
1. Search input with surrounding spaces / mixed case / `#0` / `#152` / `abc1` — trimmed; digits-only with no match → no results (not everything); `abc1` is a name search.
2. Corrupt or foreign `localStorage` data (non-JSON, ids out of range, duplicates, >6, name >20 chars) → sanitised, app still loads.
3. Share link `?ids=` with garbage (`abc,0,999,6,6,25`) → `[6,25]`; `?ids=` empty → empty team.
4. Deep link reload on `/pokemon/mr-mime`, `/types/fire`, `/team/analysis`, `/compare?left=x` → served index.html and renders correctly; unknown slug/type → not-found copy.
5. Rendering of names with special characters (`Nidoran♀`, `Farfetch'd`, `Mr. Mime`) — HTML-escaped, matched by search (`nidoran` finds both, `farfetch` works).

---

### Task 1: Data server and start script

**Files:**
- Create: `server/normalise.js`, `server/server.js`, `start.sh`, `package.json` (`{"type":"module","scripts":{"test":"node --test test/"}}`)
- Test: `test/normalise.test.js`, `test/server.test.js`

**Interfaces:**
- Produces: `normalisePokemon(pokemonJson, speciesJson) -> Pokemon`, `normaliseType(typeJson) -> TypeRel`, `loadAll(apiBase) -> Promise<{pokemon: Pokemon[], types: Record<string, TypeRel>}>`, `createServer({apiBase, mediaBase, publicDir}) -> http.Server` (data loads in background; `/data.json` waits for it).
- `Pokemon = {id, slug, name, genus, flavor, height (dm), weight (hg), abilities: [{slug, hidden}], stats: {hp, attack, defense, spAtk, spDef, speed}, types: string[], artwork: "/media/..."}`
- `TypeRel = {doubleTo, halfTo, noTo, doubleFrom, halfFrom, noFrom}` each `string[]` of type names.
- `/data.json` → `{pokemon: Pokemon[151 sorted by id], types: {<18 names>: TypeRel}}`.

- [ ] **Step 1: Write failing tests.** `normalise.test.js`: from fixture objects (inline minimal JSON), assert `name` from `names` where language `en` (`Mr. Mime`), `genus` en, `flavor` = LAST English entry with `"a\nb\fc"` → `"a b c"` (runs of `\n\f\r` + surrounding spaces collapse to one space), abilities order + `hidden`, types in slot order, artwork `http://localhost:8000/media/x.png` → `/media/x.png`, and that `past_types` in the fixture is ignored. `server.test.js` (needs live API; skip if `fetch(POKEAPI)` fails): start on an ephemeral port, assert `/data.json` has 151 pokemon, `#122` name `Mr. Mime`, `#29` `Nidoran♀`, 18 types with `types.fire.doubleTo` containing `grass`; `/pokemon/pikachu` and `/team/analysis` return 200 HTML; `/media/sprites/pokemon/other/official-artwork/25.png` returns `image/png`; `/app.js` served with JS content type.
- [ ] **Step 2: Run `node --test test/` — expect FAIL (modules missing).**
- [ ] **Step 3: Implement.** Fetch with concurrency ~10, retry each request 3×; whole load retried every 3 s until success. Static files from `public/` with content types for html/js/css/png/svg/json; path traversal rejected. Non-file paths → `public/index.html`. Media proxy streams upstream body + content-type with `Cache-Control: public, max-age=86400`. `start.sh`: `#!/bin/sh` / `cd "$(dirname "$0")"` / `exec node server/server.js` (chmod +x). Create a placeholder `public/index.html` so the test passes.
- [ ] **Step 4: Run tests — PASS. Run `./start.sh` and `curl localhost:3000/data.json | head -c 300`.**
- [ ] **Step 5: Commit** `feat: data server and start script`.

### Task 2: Pure logic module

**Files:**
- Create: `public/lib/logic.js`
- Test: `test/logic.test.js`

**Interfaces (all exported):**
- `TYPE_ORDER: string[]`, `TYPE_COLORS: Record<string,string>`
- `formatNumber(id) -> "#025"`, `capitalise(type) -> "Fire"`, `formatAbility(slug) -> "Lightning Rod"`, `formatHeight(dm) -> "0.4 m"`, `formatWeight(hg) -> "6.0 kg"`, `multiplierLabel(m) -> "4×"|"2×"|"½×"|"¼×"|"0×"|""` (1 → "")
- `STAT_ROWS: [{key:'hp',label:'HP'},{key:'attack',label:'Attack'},{key:'defense',label:'Defense'},{key:'spAtk',label:'Sp. Atk'},{key:'spDef',label:'Sp. Def'},{key:'speed',label:'Speed'}]`, `statTotal(stats) -> number`
- `matchesQuery(pokemon, query) -> bool`, `toggleType(selected: string[], type) -> string[]` (remove if present; else append, dropping oldest when length would be 3), `filterPokemon(list, query, selectedTypes) -> Pokemon[]`
- `defenseMultiplier(defTypes: string[], attackType, types) -> number`, `defenseGroups(defTypes, types) -> [{label:'4×', types:[...]}, ...]` (order 4,2,½,¼,0; empty groups omitted; types in TYPE_ORDER)
- `analyseTeam(members: Pokemon[], types) -> {rows: [{type, multipliers: number[], weak, resist}], threats: string[], notCovered: string[]}`
- `sanitiseTeam(raw, validIds: Set<number>) -> {name, ids}` (name string ≤20 chars else `My team`; ids ints in validIds, deduped, first 6), `parseIdsParam(str, validIds) -> number[]`, `addToTeam(team, id) -> {team, result: 'added'|'duplicate'|'full'}`, `removeFromTeam(team, id) -> team`, `clampName(s) -> s.slice(0,20)`
- `compareStats(a, b) -> [{label, left, right, winner: 'left'|'right'|null, diff}]` (6 rows + `Total`), `verdict(a, b) -> "Raichu has the higher total (+165)" | "Same total"`
- `escapeHtml(s) -> string`

- [ ] **Step 1: Write failing tests** using a small fixture set built from real data facts:
  - `matchesQuery`: Pikachu(25) matches `'25'`, `'025'`, `'#25'`, `' PIKA '`; Bulbasaur matches `'1'`, Pikachu doesn't match `'1'`; `'#152'` matches none; `'nidoran'` matches both Nidorans; `'abc1'` is a substring search (matches none).
  - `toggleType(['water','ice'],'fire')` → `['ice','fire']`; `toggleType(['water'],'water')` → `[]`.
  - `filterPokemon` with fixture Dewgong (water,ice), Lapras (water,ice), Psyduck (water) and `['water','ice']` → Dewgong, Lapras.
  - `defenseMultiplier(['water','flying'],'electric', types)` = 4; `(['normal'],'ghost')` = 0; `(['grass','poison'],'grass')` = 0.25.
  - `analyseTeam` with Charizard(fire,flying), Gyarados(water,flying), Onix(rock,ground) using a types fixture containing at least rock/electric/water/ice relations: `rows` has 18 entries in TYPE_ORDER; rock row weak=2 (Charizard 4×, Gyarados 2×), resist=1 (Onix) → `threats` includes `rock`; threats sorted weak desc then type order; `notCovered` = TYPE_ORDER minus union of members' types' `doubleTo`, in TYPE_ORDER. Empty team → threats `[]`, notCovered = all 18.
  - `formatHeight(4)` `0.4 m`, `formatWeight(60)` `6.0 kg`, `formatWeight(905)` `90.5 kg`, `formatAbility('lightning-rod')` `Lightning Rod`, `formatNumber(6)` `#006`, `multiplierLabel(0.5)` `½×`.
  - `parseIdsParam('abc,0,999,6,6,25', valid1to151)` → `[6,25]`; `'1,2,3,4,5,6,7'` → first 6; `''` → `[]`.
  - `sanitiseTeam('not json'…)`: given parsed garbage `{name: 5, ids:[1,1,'x',200]}` → `{name:'My team', ids:[1]}`; name of 25 chars → first 20.
  - `addToTeam` duplicate → `'duplicate'` unchanged; 6 members → `'full'` unchanged.
  - `compareStats(pikachu, raichu)` HP row 35 vs 60 → winner `right`, diff 25; equal row → winner null, diff 0; `verdict` → `Raichu has the higher total (+165)` (totals 320 vs 485); equal totals → `Same total`.
  - `escapeHtml("Farfetch'd <b>")` escapes `'` `<` `>` `&` `"`.
- [ ] **Step 2: Run `node --test test/logic.test.js` — FAIL.**
- [ ] **Step 3: Implement** `public/lib/logic.js` (pure, no DOM). Query rule: trim; `/^#?\d+$/` → `parseInt === id`; else lowercase substring of `name`.
- [ ] **Step 4: Run tests — PASS.**
- [ ] **Step 5: Commit** `feat: pure logic for search, types, team analysis`.

### Task 3: App shell, router, store, shared UI, styles

**Files:**
- Create: `public/index.html`, `public/styles.css`, `public/app.js`, `public/lib/store.js`, `public/lib/ui.js`
- Test: `test/store.test.js`

**Interfaces:**
- Consumes: Task 2 functions; `/data.json`.
- Produces:
  - `store.js`: `createStore(storage, validIds) -> {get(): {name, ids}, setName(s), add(id) -> 'added'|'duplicate'|'full', remove(id), replaceIds(ids), subscribe(fn)}`; localStorage key `kanto-team`; uses `sanitiseTeam` on load.
  - `ui.js`: `typeChip(type) -> html` (`<a class="chip" href="/types/<type>" style="--c:<color>">Fire</a>`, dark text on light colours, white on dark ones), `pokemonCard(p) -> html` (link to `/pokemon/<slug>` with artwork, number, name, chips — chips are separate links, so the card is a container with an overlay link or a stretched link), `notFound(title) -> html` (`<h1>title</h1>` + link `Back to the Pokédex` to `/`).
  - `app.js`: loads data once, builds `ctx = {data, bySlug, byId, store, navigate(url)}`; routes `/` → `pages/pokedex.js`, `/pokemon/:slug` → `pages/detail.js`, `/types/:type` → `pages/type.js`, `/compare` → `pages/compare.js`, `/team` → `pages/team.js`, `/team/analysis` → `pages/analysis.js`, else `notFound('Page not found')`. Each page module exports `render(root, ctx, params, query)`. Intercepts same-origin `<a>` clicks → `history.pushState` + render; handles `popstate`; scrolls to top on navigation; sets `document.title`.
  - Header: Poké Ball SVG mark + `Kanto Team Planner` linking `/`; nav `Pokédex`, `Compare`, `Team N/6` (count in a pill), active item dark pill (`aria-current="page"`); counter re-renders on store change.
- [ ] **Step 1: Write failing `store.test.js`** with a fake storage object: default `{name:'My team', ids:[]}`; add/duplicate/full results; persisted JSON under `kanto-team`; corrupt stored string → defaults; `setName` clamps to 20; subscribers called on change.
- [ ] **Step 2: Run — FAIL. Step 3: implement store, shell, router, ui, styles.** Styles per mockups: background `#f4efe7`-ish, white cards radius ~24px soft shadow, heavy headings (system font stack, weight 800, negative tracking), monospace small labels, 5-col card grid desktop → 2-col at ≤600px, max content width ~1184px. Loading state text `Loading…` until data arrives.
- [ ] **Step 4: Run tests — PASS; start server, open `/` and an unknown path in a browser or `curl` to confirm HTML shell served.**
- [ ] **Step 5: Commit** `feat: app shell, router, team store`.

### Task 4: Pokédex and Detail pages

**Files:** Create `public/pages/pokedex.js`, `public/pages/detail.js`; modify `public/styles.css`.

**Interfaces:** Consumes Task 2 (`filterPokemon`, `toggleType`, formatting, `defenseGroups`, `STAT_ROWS`, `statTotal`), Task 3 (`ctx`, `pokemonCard`, `typeChip`, `notFound`).

- [ ] **Step 1: Pokédex.** `h1` `Pokédex`; search input (`type="search"`, placeholder `Search by name or number`, label for a11y); 18 type toggle buttons in TYPE_ORDER (`aria-pressed`, coloured dot); counter `Showing X of 151`; grid of cards. Re-render only the counter + grid on input (keep input focus). No results: `No Pokémon match your search.` + `<button>Clear filters</button>` resetting query and types. No add-to-team control.
- [ ] **Step 2: Detail.** Unknown slug → `notFound('Pokémon not found')`. Otherwise: `← Back to Pokédex` link; artwork; number; `h1` name; genus; chips; flavor; Height/Weight/Abilities (`Static, Lightning Rod (hidden)`); `Add to team` button + message element (`aria-live="polite"`) with `<Name> joined your team.` / `<Name> is already in your team.` / `Your team is full (6/6).`; `Compare` link → `/compare?left=<slug>`; `Base stats` card: 6 rows label/value/bar (`width = value/255*100%`) + `Total`; `Type defenses` card: groups `4×`…`0×` with chips, empty hidden; prev/next links `#024 Arbok`, `#026 Raichu` (omitted at ends).
- [ ] **Step 3: Verify** in a browser at 1280 and 390 widths (or headless Chrome if available): `pika` → 1 result counter `Showing 1 of 151`; Water+Ice → Dewgong, Cloyster, Lapras; adding a third type drops the oldest; `/pokemon/pikachu` shows `0.4 m`, `6.0 kg`, `Static, Lightning Rod (hidden)`, prev `#024 Arbok` next `#026 Raichu`; `/pokemon/bulbasaur` has no prev; `/pokemon/nope` shows `Pokémon not found`.
- [ ] **Step 4: Commit** `feat: pokedex and detail pages`.

### Task 5: Type and Compare pages

**Files:** Create `public/pages/type.js`, `public/pages/compare.js`; modify `public/styles.css`.

**Interfaces:** Consumes Task 2 (`compareStats`, `verdict`, `TYPE_COLORS`), Task 3.

- [ ] **Step 1: Type page.** Unknown → `notFound('Type not found')`. Banner in type colour with `h1` capitalised name; `Attacking` card: `Super effective against` / `Not very effective against` / `No effect against`; `Defending` card: `Weak to` / `Resists` / `Immune to`; chips in TYPE_ORDER; empty → `None`. Pokémon section: count `N Pokémon` + cards in number order, or `No Kanto Pokémon has this type.`
- [ ] **Step 2: Compare page.** `h1` `Compare`; two cards labelled `Left Pokémon` / `Right Pokémon`, each a text input with `<datalist>` of English names (resolve exact name, case-insensitive, to slug on `change`/`input`); choosing updates URL via `history.replaceState` to `/compare?left=…&right=…` (omit unset side). Unset/invalid side → `Choose a Pokémon`. When set: artwork, number, name, chips. When both set: verdict line above a table (`Stat`, left name, right name) with rows from `compareStats`; winner cell gets class `win` and text `110 +20`.
- [ ] **Step 3: Verify:** `/types/electric` lists Weak to Ground, Resists Flying/Steel/Electric, Immune to None, `9 Pokémon`; a type with no Kanto Pokémon in `/data.json` (find one, e.g. check `dark`) → `No Kanto Pokémon has this type.`; `/compare?left=pikachu&right=raichu` → `Raichu has the higher total (+165)`, HP `60 +25` highlighted; `/compare` → both sides `Choose a Pokémon`; picking updates URL.
- [ ] **Step 4: Commit** `feat: type and compare pages`.

### Task 6: Team and Team analysis pages

**Files:** Create `public/pages/team.js`, `public/pages/analysis.js`; modify `public/styles.css`.

**Interfaces:** Consumes Task 2 (`analyseTeam`, `parseIdsParam`, `multiplierLabel`), Task 3 (`store`).

- [ ] **Step 1: Team page.** If query has `ids` param: `store.replaceIds(parseIdsParam(...))` then `history.replaceState` to `/team`. `h1` = team name (or `My team` if blank). `Team name` labelled input (`maxlength=20`, plus clamp on input), persisted on input. Counter `N/6`. Non-empty: 6 slots — member: artwork, number, name, chips, `Remove` button; empty slot: link `Empty slot` → `/`. `Share link` labelled read-only input `${location.origin}/team?ids=6,130,25`; `Analyse weaknesses` link → `/team/analysis`. Empty team: `Your team is empty.` + `Browse the Pokédex` link; share link and analyse link hidden; name + counter remain.
- [ ] **Step 2: Analysis page.** `← Back to team`; `h1` `Team analysis`. Empty → `Add Pokémon to your team to see its weaknesses.` with a link `Browse the Pokédex` to `/`. Else cards `Major threats` (chips or `No major threats.`), `Not covered` (chips or `Every type is covered.`), and `Type defenses` table: header `Attacking type`, member names, `Weak`, `Resist`; 18 rows; multiplier cells blank for 1×, tinted red >1 and green <1; table wrapper `overflow-x:auto`.
- [ ] **Step 3: Verify:** add Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax → analysis threats `Rock` only, Not covered `Normal, Ghost, Electric, Psychic, Dragon, Dark` (matches mockup); 7th add on detail → `Your team is full (6/6).`; nav shows `Team 6/6`; reload keeps team; `/team?ids=abc,0,999,6,6,25` → team Charizard, Pikachu and URL `/team`; remove all → empty state; analysis empty message.
- [ ] **Step 4: Commit** `feat: team and analysis pages`.

### Task 7: End-to-end verification

- [ ] **Step 1:** `npm test` — all pass.
- [ ] **Step 2:** Fresh `./start.sh`; screenshot each page at 1280 and 390 (headless Chrome/Chromium if installed; else manual curl + review) and compare against `po-files/`.
- [ ] **Step 3:** Confirm no external URLs: `grep -rn "http" public/ | grep -v localhost` returns nothing of concern.
- [ ] **Step 4:** Commit any fixes.
