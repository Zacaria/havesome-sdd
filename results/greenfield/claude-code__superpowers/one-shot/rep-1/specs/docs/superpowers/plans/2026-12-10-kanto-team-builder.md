# Kanto Team Builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An offline single-page web app on port 3000 for browsing the 151 Kanto Pokémon, type guides, comparing two Pokémon, and building/analysing a team of up to six.

**Architecture:** A zero-dependency Node `http` server serves `public/` and proxies `/api/v2/*` and `/media/*` to `http://localhost:8000`. The browser app is plain ES modules: pure logic (`logic.js`), data loading (`data.js`), team storage (`store.js`), hash router (`router.js`), and views that are **pure functions returning HTML strings** (so they are unit-testable in Node without a browser); `app.js` wires events via delegation and re-renders.

**Tech Stack:** Node 22 (built-ins only), `node --test`, vanilla JS/CSS. No npm packages (no registry access), no browser available for automated tests.

**Spec:** `docs/superpowers/specs/2026-12-10-kanto-team-builder-design.md` (mockups in `po-files/`).

## Global Constraints

- `/app/start.sh` starts the app on port **3000**; no internet at runtime (no CDNs, no web fonts, no remote images). Use `/media/...` artwork via the proxy, never `raw.githubusercontent.com`.
- Modern rules only: use `types`, `damage_relations`, `stats`; ignore `past_types`, `past_damage_relations`, `past_stats`.
- Type order everywhere = API id order: normal, fighting, flying, poison, ground, rock, bug, ghost, steel, fire, water, grass, electric, psychic, ice, dragon, dark, fairy.
- Team: max 6, one of each species, ordered; persisted in `localStorage` with a team name (default "My team").
- Major threat: Weak ≥ 2 **and** Weak > Resist (Weak = members ×>1, Resist = members ×<1 incl. ×0); sorted Weak desc then type order; empty → `No major threats.`
- Not covered: defending types that no team member's own type hits for 2×; type order; empty → `Every type is covered.`
- Pokédex filter: up to two types; Pokémon must have **every** selected type; selecting a third drops the oldest; combines with search.
- Compare: a side not chosen shows `Choose a Pokémon`; no default Pokémon.
- Copy strings (titles, eyebrows, subtitles) exactly as in the spec's Screens section.
- Decorative page counters (big faint mono, right of subtitle): Pokédex `01 / 06`, Compare `04 / 06`, Team `n / 6` (team size), Analysis `0n / 06` (team size).
- Display names: title-case API names with special cases `nidoran-f` → "Nidoran♀", `nidoran-m` → "Nidoran♂", `mr-mime` → "Mr. Mime", `farfetchd` → "Farfetch’d"; numbers `#006`.

## Review Focus

1. Corrupt/stale `localStorage` (invalid JSON, unknown ids, duplicates, >6 entries) → app loads, team sanitised (Task 3 test `sanitiseTeam`).
2. Unknown route or out-of-range id (`#/pokemon/0`, `#/pokemon/999`, `#/type/foo`) → friendly "Not found" view with link to Pokédex, no crash (Task 4 tests).
3. Search with spaces/case/leading `#` or zeros (`" PIKA "`, `#25`, `025`) matches; numeric query matches by exact number only (Task 2 test).
4. Upstream API down when server starts or a request fails → proxy returns 502 JSON, UI shows an error message with "Retry" instead of a blank page (Task 1 test, Task 4 view).
5. Same Pokémon on both compare sides → allowed, headline says "Both have the same total (N)" (Task 6 test).

---

## File Structure

```
start.sh                 # exec node server.js
package.json             # {"type":"module","scripts":{"test":"node --test tests/"}}
server.js                # static + proxy; export createServer({root, upstream})
public/index.html        # shell: header/nav + <main id="app">
public/css/styles.css    # all styles, responsive at 390px
public/js/logic.js       # pure: names, formatting, type math, analysis, search, compare
public/js/data.js        # loadAll(fetchFn) -> {pokemon[], types[]} ; loadSpecies(id)
public/js/store.js       # team persistence
public/js/router.js      # parseRoute(hash), href builders
public/js/views/common.js  # header nav, typeChip, pokemonCard, pageHead
public/js/views/pokedex.js, detail.js, types.js, compare.js, team.js, analysis.js
public/js/app.js         # bootstrap, state, event delegation, render loop
tests/fixtures/types.json, tests/fixtures/pokemon.json   # snapshots from the API (normalised)
tests/*.test.js
```

Normalised shapes (produced by Task 2, used everywhere):
- `Pokemon = { id:number, name:string /*api*/, displayName:string, types:string[] /*slot order*/, stats:{hp,attack,defense,'special-attack','special-defense',speed}, height:number /*dm*/, weight:number /*hg*/, abilities:{name:string, hidden:boolean}[], artwork:string /*'/media/...official-artwork/N.png'*/ }`
- `TypeInfo = { id:number, name:string, double_to:string[], half_to:string[], no_to:string[], double_from:string[], half_from:string[], no_from:string[], pokemon:number[] /*ids ≤151*/ }`
- `Chart = Map<attacker, Map<defender, 0|0.5|1|2>>` built from `TypeInfo[]`.

---

### Task 1: Server, start script, app shell

**Files:** Create `start.sh`, `package.json`, `server.js`, `public/index.html`, `public/css/styles.css` (base tokens + header), `tests/server.test.js`

**Interfaces:**
- Produces: `createServer({ root: string, upstream: string }) -> http.Server` (exported from `server.js`); when run directly listens on `process.env.PORT || 3000`.

- [ ] **Step 1: Write failing tests** in `tests/server.test.js` (listen on port 0, upstream = a stub `http` server started in the test):
  - `GET /` → 200, `content-type` contains `text/html`, body contains `id="app"`.
  - `GET /js/app.js` → `text/javascript`; `GET /css/styles.css` → `text/css`.
  - `GET /api/v2/type/1/` → body/status passed through from stub; `GET /media/x.png` passes through with stub's content-type.
  - `GET /../server.js` → 404 (no path traversal); `GET /nope.txt` → 404.
  - Upstream pointed at a closed port → `/api/v2/type/1/` returns 502 with JSON `{error}`.
- [ ] **Step 2:** `node --test tests/` → FAIL (module missing).
- [ ] **Step 3: Implement.** `server.js`: static files from `public/` with a mime map (html, js, css, png, svg, json); proxy via `fetch` to `upstream + req.url`, copying status, `content-type`, and an in-memory cache of successful GET bodies (API is frozen). `start.sh`: `#!/usr/bin/env bash`, `cd "$(dirname "$0")"`, `exec node server.js` (chmod +x). `index.html`: header with logo (inline SVG Poké Ball), "**Kanto** Team Builder", nav links `#/` Pokédex, `#/compare` Compare, `#/team` Team with `<span class="badge" id="team-count">0/6</span>`, `<main id="app">`, `<script type="module" src="/js/app.js">`; a placeholder `app.js`. CSS: design tokens (bg `#f4efe8`, card `#fff`, ink `#18181b`, coral accent `#ef7a5e`, radius 24px), system font stacks (display: heavy weight, `letter-spacing:-0.05em`; mono: `ui-monospace, "DejaVu Sans Mono", monospace`), header + nav pills.
- [ ] **Step 4:** `node --test tests/` → PASS. Also `./start.sh &` then `curl -s localhost:3000/api/v2/pokemon/1/ | head -c 50` shows bulbasaur JSON.
- [ ] **Step 5: Commit** `feat: server, start script and app shell`.

### Task 2: Pure logic — names, formatting, normalisation, type math, search

**Files:** Create `public/js/logic.js`, `tests/logic.test.js`, `tests/fixtures/types.json`, `tests/fixtures/pokemon.json`, `scripts/make-fixtures.mjs`

**Interfaces:**
- Produces (all exported from `logic.js`):
  - `TYPE_ORDER: string[]`, `TYPE_COLORS: Record<string,string>`
  - `displayName(apiName) -> string`, `titleCase(slug) -> string` ("solar-power" → "Solar Power"), `formatNumber(id) -> '#006'`, `formatHeight(dm) -> '1.7 m'`, `formatWeight(hg) -> '90.5 kg'`
  - `normalizePokemon(apiJson) -> Pokemon`, `normalizeType(apiJson) -> TypeInfo`
  - `pickFlavorText(speciesJson) -> string` (last `en` entry, `\s`/`\f`/soft-hyphen collapsed to single spaces), `pickGenus(speciesJson) -> string`
  - `buildChart(types: TypeInfo[]) -> Chart`, `multiplier(chart, attacker, defenderTypes: string[]) -> number`
  - `defenseProfile(chart, defenderTypes) -> {x4,x2,x05,x025,x0: string[]}` (attackers in type order)
  - `matchesSearch(pokemon, query) -> boolean`, `filterPokedex(list, {q, types}) -> Pokemon[]`, `toggleFilterType(selected: string[], type) -> string[]`
- [ ] **Step 1:** Write `scripts/make-fixtures.mjs` that fetches all 18 types and Pokémon 1–151 from `http://localhost:8000/api/v2/`, normalises them with `logic.js`, and writes the two fixture files. (Write the normalisers' signatures first; the script is run in Step 4.)
- [ ] **Step 2: Write failing tests** (`tests/logic.test.js`, loading fixtures):
  - `displayName('nidoran-f') === 'Nidoran♀'`, `('mr-mime') === 'Mr. Mime'`, `('farfetchd') === 'Farfetch’d'`, `('charizard') === 'Charizard'`; `titleCase('solar-power') === 'Solar Power'`.
  - `formatNumber(6) === '#006'`, `formatHeight(17) === '1.7 m'`, `formatWeight(905) === '90.5 kg'`.
  - fixture Pokémon 35 types `['fairy']`; 81 types `['electric','steel']`; 6 stats total 534; 6 abilities `[{name:'blaze',hidden:false},{name:'solar-power',hidden:true}]`; artwork `'/media/sprites/pokemon/other/official-artwork/6.png'`.
  - `pickFlavorText` on an inline species stub with en entries `['old\ftext', 'Its wings can carry\nthis Pokémon']` plus a `fr` entry last → `'Its wings can carry this Pokémon'`; `pickGenus` → `'Flame Pokémon'`.
  - `multiplier(chart,'rock',['fire','flying']) === 4`, `('ground',['electric','steel'])===4`, `('ghost',['normal'])===0`, `('electric',['ground','water'])===0`, `('ice',['fire','flying'])===1`.
  - `defenseProfile(chart,['electric']).x2` deep-equals `['ground']`, `.x05` deep-equals `['flying','steel','electric']`.
  - Search: `matchesSearch(pikachu,' PIKA ')`, `'#25'`, `'025'`, `'25'` true; `'2'` false for Pikachu (numeric = exact number) ; `filterPokedex(all,{q:'',types:['water','ice']})` ids deep-equal `[87,91,131]`; `filterPokedex(all,{q:'',types:[]}).length===151`; `filterPokedex(all,{q:'zzz',types:[]})` empty.
  - `toggleFilterType([], 'water')` → `['water']`; `(['water'],'water')` → `[]`; `(['water','ice'],'fire')` → `['ice','fire']`.
- [ ] **Step 3:** `node --test tests/logic.test.js` → FAIL.
- [ ] **Step 4: Implement** `logic.js`, run `node scripts/make-fixtures.mjs`, commit fixtures. `TYPE_COLORS` (chip bg): normal `#a8a77a`, fighting `#c22e28`, flying `#a98ff3`, poison `#a33ea1`, ground `#e2bf65`, rock `#b6a136`, bug `#a6b91a`, ghost `#735797`, steel `#b7b7ce`, fire `#ee8130`, water `#6390f0`, grass `#7ac74c`, electric `#f7d02c`, psychic `#f95587`, ice `#96d9d6`, dragon `#6f35fc`, dark `#705746`, fairy `#d685ad`. `normalizeType.pokemon` keeps only ids ≤ 151.
- [ ] **Step 5:** tests PASS. **Commit** `feat: pure logic for names, types and search`.

### Task 3: Team analysis logic and team store

**Files:** Modify `public/js/logic.js`; Create `public/js/store.js`; Test `tests/analysis.test.js`, `tests/store.test.js`

**Interfaces:**
- Consumes: `buildChart`, `multiplier`, `TYPE_ORDER` (Task 2).
- Produces:
  - `analyseTeam(chart, members: Pokemon[]) -> { rows: {attacker, multipliers:number[], weak:number, resist:number}[] /*18, type order*/, majorThreats: string[], notCovered: string[] }`
  - `compareStats(a: Pokemon, b: Pokemon) -> { rows:{key,label,a,b,diff /*b-a*/}[], totalA, totalB, headline:string }` — labels HP, Attack, Defense, Sp. Atk, Sp. Def, Speed; headline `"<Name> has the higher total (+N)"` or `"Both have the same total (N)"`.
  - `store.js`: `MAX_TEAM = 6`; `sanitiseTeam(raw:any) -> {name:string, ids:number[]}`; `createStore(storage = globalThis.localStorage) -> { get():{name,ids}, add(id):boolean, remove(id), has(id):boolean, isFull():boolean, setName(name), subscribe(fn) }`. Storage key `kanto-team-v1`.
- [ ] **Step 1: Failing tests** (fixtures; mockup team ids `[6,130,25,3,65,143]`):
  - `majorThreats` deep-equals `['rock']`; `notCovered` deep-equals `['normal','ghost','electric','psychic','dragon','dark']`.
  - rock row: `multipliers` `[4,2,1,1,1,1]`, `weak 2`, `resist 0`; electric row `weak 2, resist 2`; ghost row resist counts Snorlax's ×0 (resist ≥ 1).
  - Sort: ids `[6,12,123]` (Charizard, Butterfree, Scyther) → `majorThreats[0]==='rock'` (weak 3) and the list equals the rows filtered by the rule, sorted by weak desc then TYPE_ORDER.
  - Empty team → `majorThreats []`, `notCovered` equals all 18 types.
  - Messages: `majorThreatsMessage([])==='No major threats.'`, `notCoveredMessage([])==='Every type is covered.'` (export both; return `null` for non-empty lists).
  - `compareStats(p25,p26).headline === 'Raichu has the higher total (+165)'`; `compareStats(p25,p25).headline === 'Both have the same total (320)'`.
  - store (in-memory fake storage object with getItem/setItem): add 7 distinct ids → 7th returns false, length 6; add duplicate returns false; remove; name persists across a new `createStore` on the same storage; `sanitiseTeam('not json')`, `{ids:[0,152,'x',1,1,2,3,4,5,6,7]}` → ids `[1,2,3,4,5,6]`, name defaults to `'My team'` when missing/blank.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement. **Step 4:** run → PASS.
- [ ] **Step 5: Commit** `feat: team analysis, compare stats and team store`.

### Task 4: Data loading, router, common view parts, Pokédex and detail views, app wiring

**Files:** Create `public/js/data.js`, `public/js/router.js`, `public/js/views/common.js`, `public/js/views/pokedex.js`, `public/js/views/detail.js`; replace placeholder `public/js/app.js`; extend `styles.css`; Test `tests/router.test.js`, `tests/views-pokedex.test.js`

**Interfaces:**
- Consumes: Tasks 2–3.
- Produces:
  - `data.js`: `loadAll(fetchFn = fetch) -> Promise<{pokemon: Pokemon[], types: TypeInfo[], chart: Chart, byId: Map, byName: Map}>` (concurrency ≤ 12, URLs relative `/api/v2/...`, results cached in `sessionStorage` key `kanto-data-v1`); `loadSpecies(id) -> Promise<{genus, flavor}>` (memoised).
  - `router.js`: `parseRoute(hash) -> {name:'pokedex'|'pokemon'|'types'|'type'|'compare'|'team'|'analysis'|'notfound', params}`; `pokedexHref({q,types})`, `compareHref({left,right})`. Pokédex params `{q:string, types:string[]}` from `#/?q=..&types=a,b` (unknown types dropped, max 2); compare `{left:number|null, right:number|null}` (invalid → null).
  - `common.js`: `escapeHtml(s)`, `typeChip(type, {link=true})`, `pokemonCard(p)`, `pageHead({eyebrow:[string,string], title, subtitle, counter:[string,string]})`, `notFound()`, `errorView(message)` (with a `data-action="retry"` button).
  - `pokedex.js`: `renderPokedex(data, params) -> string`; `detail.js`: `renderDetail(data, id, species|null, team:{has,isFull}) -> string`.
  - Event contract in `app.js` (delegation): `data-action="add-team" data-id`, `"remove-team" data-id`, `"filter-type" data-type`, `"retry"`; search input `id="search"` updates the hash with `history.replaceState` (keeps focus, no full re-render of input).
- [ ] **Step 1: Failing tests:**
  - router: `parseRoute('')`/`'#/'` → pokedex `{q:'',types:[]}`; `'#/?q=char&types=fire,flying,water'` → types `['fire','flying']`; `'#/pokemon/6'` → pokemon id 6; `'#/pokemon/0'`, `'#/pokemon/152'`, `'#/pokemon/abc'`, `'#/type/foo'`, `'#/zzz'` → notfound; `'#/compare?left=25'` → `{left:25,right:null}`; `'#/team/analysis'` → analysis; round trip `parseRoute(pokedexHref({q:'mr mime',types:['psychic']}))`.
  - pokedex view (fixture data): default contains `Showing 151 of 151`, `Pokédex`, `Search by name or number`, 18 `data-action="filter-type"` buttons; with `types:['water','ice']` contains `Showing 3 of 151`, `Dewgong`, `aria-pressed="true"` twice; with `q:'zzz'` contains an empty-state message `No Pokémon match`; `escapeHtml` applied (q `<b>` rendered as `&lt;b&gt;` in the input value).
  - detail view (species stub `{genus:'Flame Pokémon', flavor:'Its wings…'}`): contains `Charizard`, `#006`, `Flame Pokémon`, `1.7 m`, `90.5 kg`, `Blaze, Solar Power (hidden)`, `Add to team`, `href="#/compare?left=6"`, `Base stats`, `Type defenses`, `534`; with `team.has(6)` → `Remove from team`; with `isFull` and not member → button `disabled` and `Team is full`.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement. Detail layout per mockup (artwork in type-tinted circle left, info right; 390px stacks). Base stats card: six labelled bars (width = stat/255) + total. Type defenses card: groups ×4, ×2, ×½, ×¼, ×0 (omit empty groups) using `defenseProfile`. While loading show a skeleton/"Loading the Pokédex…"; on `loadAll` failure render `errorView` with Retry. Species loads after first render, then re-renders.
- [ ] **Step 4:** run → PASS; start server and `curl -s localhost:3000/js/app.js` loads; manual sanity via `node -e` importing views is covered by tests.
- [ ] **Step 5: Commit** `feat: pokedex and pokemon detail screens`.

### Task 5: Type index and type guide

**Files:** Create `public/js/views/types.js`; modify `app.js`, `pokedex.js` (add "All types →" link `href="#/types"` beside FILTER BY TYPE), `styles.css`; Test `tests/views-types.test.js`

**Interfaces:**
- Produces: `renderTypeIndex(data) -> string`, `renderTypeGuide(data, name) -> string`.
- [ ] **Step 1: Failing tests:** index contains 18 `href="#/type/` links in TYPE_ORDER; guide for `electric` contains `THE TYPE GUIDE`, `/ 13` (id), `Electric`, `Strengths, weaknesses, and the Pokémon that call this type their own.`, sections `Super effective against` (flying, water), `Not very effective against` (grass, electric, dragon), `No effect against` (ground), `Weak to` (ground), `Resists` (flying, steel, electric), `Immune to` followed by `None`; contains 9 Pokémon cards (Pikachu…Jolteon). Guide for `dark` contains its Kanto Pokémon list or an empty state "No Kanto Pokémon have this type." if none.
- [ ] **Step 2:** FAIL. **Step 3:** implement (banner background = type colour; text dark on light types, white on dark types — pick by luminance). **Step 4:** PASS. **Step 5: Commit** `feat: type index and type guide`.

### Task 6: Compare

**Files:** Create `public/js/views/compare.js`; modify `app.js` (select `change` → `location.hash = compareHref(...)`), `styles.css`; Test `tests/views-compare.test.js`

**Interfaces:** Consumes `compareStats`, `compareHref`. Produces `renderCompare(data, {left,right}) -> string`; selects `name="left"`/`name="right"` with `data-action="compare-select"`.
- [ ] **Step 1: Failing tests:** `{left:null,right:null}` → `Choose a Pokémon` appears for both sides (≥2 occurrences), 151 options per select, no `Base stats` table, no headline; `{left:25,right:null}` → Pikachu card + one `Choose a Pokémon`; `{left:25,right:26}` → `Raichu has the higher total (+165)`, row `HP` with `35`, `60`, `+25`, `Total` row `320`/`485`; `{left:25,right:25}` → `Both have the same total (320)`; option for 25 is `selected` in left select.
- [ ] **Step 2:** FAIL. **Step 3:** implement per mockup (two cards, VS between; 390px keeps two narrow columns). **Step 4:** PASS. **Step 5: Commit** `feat: compare screen`.

### Task 7: My team and Team analysis

**Files:** Create `public/js/views/team.js`, `public/js/views/analysis.js`; modify `app.js` (team-name input `id="team-name"` → `store.setName` on `input`; header badge `n/6` updated on every store change), `styles.css`; Test `tests/views-team.test.js`

**Interfaces:** Consumes `analyseTeam`, `majorThreatsMessage`, `notCoveredMessage`, store. Produces `renderTeam(data, team:{name,ids}) -> string`, `renderAnalysis(data, team) -> string`.
- [ ] **Step 1: Failing tests:**
  - team with mockup ids: contains `My team`, `Six slots. Endless possibilities. Build a team that feels like yours.`, `Analyse weaknesses` linking `#/team/analysis`, `01 / TEAM MEMBER` … `06 / TEAM MEMBER`, 6 `data-action="remove-team"`, `6 / 6`; team name value escaped. Team with 2 ids → 4 empty slots with link to `#/`.
  - analysis with mockup ids: `Team analysis`, `Major threats`, exactly one chip inside the threats card (`Rock`), `Not covered` chips Normal, Ghost, Electric, Psychic, Dragon, Dark in that order, `Type defenses`, `18 TYPES`, column headers Charizard…Snorlax, a rock row with `4×` and `2×` cells, `Weak`/`Resist` headers.
  - analysis with ids `[25]`: contains `No major threats.`; with a covering team computed in-test (search fixtures greedily for ≤6 ids giving `notCovered.length===0`; skip-assert if none found) contains `Every type is covered.`.
  - empty team analysis → prompt with link to `#/` and no table.
- [ ] **Step 2:** FAIL. **Step 3:** implement per mockups (cards in 2 columns at 1280, 1 at 390; table horizontally scrollable; multiplier cells: red bg for >1, green for <1, blank for 1; display `4×`, `2×`, `½×`, `¼×`, `0×`). **Step 4:** PASS. **Step 5: Commit** `feat: team and team analysis screens`.

### Task 8: End-to-end verification and polish

**Files:** Modify as needed; Create `tests/e2e.test.js`

- [ ] **Step 1:** `tests/e2e.test.js`: spawn `./start.sh` (PORT 3000 or `PORT` env honoured), wait for readiness, assert `/`, `/js/app.js`, every `/js/views/*.js`, `/css/styles.css`, `/api/v2/pokemon/151/`, `/media/sprites/pokemon/other/official-artwork/25.png` return 200; import every browser module in Node (`await import(...)`) to catch syntax errors; kill server.
- [ ] **Step 2:** Run full suite `npm test` → all PASS.
- [ ] **Step 3:** grep check: `grep -rn "http" public/ | grep -v localhost` returns no remote URLs.
- [ ] **Step 4:** Compare each view's markup/CSS against the 1280 and 390 mockups (header, eyebrows, titles with coral dot, counters, cards, chips); fix discrepancies.
- [ ] **Step 5: Commit** `test: end-to-end smoke and polish`.
