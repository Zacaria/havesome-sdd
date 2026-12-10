# Kanto Team Planner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An offline web app on port 3000 to browse the 151 Kanto Pokémon, explore types, compare two Pokémon, and build/analyse a team of up to six.

**Architecture:** A dependency-free Node server fetches all needed data from the local PokéAPI once, caches it as `data/data.json`, proxies/caches official artwork under `/artwork/<id>.png`, serves static files from `public/`, and falls back to `index.html` for every app route. The browser is a vanilla-JS ES-module SPA using the History API. All rules (type math, search, team ops, analysis, compare) live in a pure module `public/js/logic.js`; all markup is produced by pure functions in `public/js/views.js` (data + state → HTML string); `public/js/app.js` only does routing, storage and event wiring. Logic and views are unit-tested in Node with `node:test`.

**Tech Stack:** Node.js 22 built-ins only (`http`, `fs`, `fetch`, `node:test`), vanilla ES modules, CSS. No npm packages (registry unreachable).

**Spec:** `docs/superpowers/specs/2026-12-10-kanto-team-planner-design.md`

## Global Constraints

- No third-party dependencies; nothing loaded from the internet at runtime (no CDN fonts/scripts/images).
- API base `http://localhost:8000/api/v2/` (overridable by env `POKEAPI_BASE`); Pokémon ids 1–151 only.
- `/app/start.sh` starts the app on port 3000 (`PORT` env overrides).
- Use current `types` and `damage_relations` only; never read `past_types` / `past_damage_relations`. Abilities never affect matchups.
- Stats, in order, with labels: HP (`hp`), Attack (`attack`), Defense (`defense`), Sp. Atk (`special-attack`), Sp. Def (`special-defense`), Speed (`speed`); plus Total.
- Standard type order: normal, fire, water, electric, grass, ice, fighting, poison, ground, flying, psychic, bug, rock, ghost, dragon, dark, steel, fairy.
- Multiplier labels: `4×`, `2×`, `½×`, `¼×`, `0×`; 1× is shown as empty string.
- Routes: `/`, `/pokemon/<slug>`, `/types`, `/types/<type>`, `/compare?left=<slug>&right=<slug>`, `/team`, `/team/analysis`.
- Images: official artwork everywhere.
- Exact copy: `Your team is full (6/6).` · `<Name> is already in your team.` · `<Name> joined your team.` · `No Pokémon match your search.` · `Clear filters` · `Choose a Pokémon.` · `<Name> has the higher total (+N)` · `Same total` · `Team name` · `My team` · `Empty slot` · `Share link` · `Analyse weaknesses` · `Your team is empty.` · `Browse the Pokédex` · `Add Pokémon to your team to see its weaknesses.` · `Major threats` · `No major threats.` · `Not covered` · `Every type is covered.` · `Weak` · `Resist` · `Add to team`.
- Display names are the English species names (e.g. `Mr. Mime`, `Nidoran♀`, `Farfetch’d`) — `<Name>` in messages means this.
- All user/API text inserted into HTML goes through `escapeHtml`.

## Review Focus

1. Dual-type immunities and quarter damage (e.g. Gengar vs Normal = 0×, Charizard vs Grass = ¼×, Gyarados vs Electric = 4×) → grouped/table values must be exact. Test in Task 1.
2. Corrupt or missing `localStorage` (bad JSON, unknown ids, >6 ids) → app loads with a sanitized team, never crashes. Test in Task 2 (`sanitizeTeam`).
3. Share link edge cases (`ids=` empty, `abc`, `0,152`, `25,25,6`, eight ids) → spec rules; no valid ids leaves team untouched. Test in Task 2.
4. Names with HTML-significant/odd characters and slugs like `mr-mime`, `nidoran-f`, `farfetchd` → routes resolve, text escaped. Test in Task 4.
5. Server restart with an existing cache, and deep-link reload (`/team/analysis`, `/compare?left=…`) → index.html served, not 404; unknown static asset → 404. Test in Task 3.

---

### Task 1: Type math

**Files:**
- Create: `package.json` (`{"name":"kanto-team-planner","private":true,"type":"module","scripts":{"test":"node --test tests/"}}`)
- Create: `public/js/logic.js`
- Test: `tests/logic-types.test.js`, `tests/fixtures/typechart.js`

**Interfaces:**
- Produces (from `public/js/logic.js`):
  - `TYPE_ORDER: string[]` (18, standard order)
  - `STATS: {key: string, label: string}[]` (6, in order above)
  - `typeLabel(type: string) => string` (capitalised, `fire` → `Fire`)
  - `TypeChart = {[attacking: string]: {double_damage_to: string[], half_damage_to: string[], no_damage_to: string[]}}`
  - `multiplier(attacking: string, defendingTypes: string[], chart: TypeChart) => number`
  - `formatMultiplier(m: number) => string` (4→`4×`, 2→`2×`, 0.5→`½×`, 0.25→`¼×`, 0→`0×`, 1→`''`)
  - `matchupGroups(defendingTypes: string[], chart) => {label: string, types: string[]}[]` — groups in order 4×, 2×, ½×, ¼×, 0×, empty groups omitted, types in TYPE_ORDER.
  - `typeRelations(type: string, chart) => {attack: {double: string[], half: string[], none: string[]}, defense: {double: string[], half: string[], none: string[]}}` — defense computed by scanning the chart (who hits `type` for 2/½/0); all lists in TYPE_ORDER.

- [ ] **Step 1: Write fixture + failing tests.** `tests/fixtures/typechart.js` exports `chart` = the full current 18-type chart built by a one-off script from `http://localhost:8000/api/v2/type/<name>/` `damage_relations` (commit the generated literal so tests don't need the API). Tests:
```js
assert.equal(multiplier('electric', ['water','flying'], chart), 4);
assert.equal(multiplier('grass', ['fire','flying'], chart), 0.25);
assert.equal(multiplier('normal', ['ghost','poison'], chart), 0);
assert.equal(multiplier('ground', ['electric','flying'], chart), 0);
assert.equal(multiplier('fire', ['normal'], chart), 1);
assert.deepEqual([4,2,1,0.5,0.25,0].map(formatMultiplier), ['4×','2×','','½×','¼×','0×']);
// Charizard
assert.deepEqual(matchupGroups(['fire','flying'], chart), [
  {label:'4×', types:['rock']}, {label:'2×', types:['water','electric']},
  {label:'½×', types:['fire','fighting','steel','fairy']}, {label:'¼×', types:['grass','bug']},
  {label:'0×', types:['ground']}]);
assert.equal(TYPE_ORDER.length, 18); assert.equal(TYPE_ORDER[17], 'fairy');
const fire = typeRelations('fire', chart);
assert.deepEqual(fire.attack.double, ['grass','ice','bug','steel']);
assert.deepEqual(fire.defense.double, ['water','ground','rock']);
assert.deepEqual(typeRelations('ghost', chart).defense.none, ['normal','fighting']);
```
- [ ] **Step 2:** `npm test` → FAIL (module/exports missing).
- [ ] **Step 3:** Implement the exports above in `public/js/logic.js` (browser-safe ES module, no Node imports).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: type math`.

### Task 2: Search, team, compare, analysis logic

**Files:**
- Modify: `public/js/logic.js`
- Test: `tests/logic-team.test.js`

**Interfaces:**
- Consumes: Task 1 exports.
- `Pokemon = {id: number, slug: string, name: string, types: string[], height: number /*m*/, weight: number /*kg*/, abilities: {name: string, hidden: boolean}[], stats: {[statKey]: number}, genus: string, flavor: string, artwork: string}`
- Produces:
  - `searchPokemon(list: Pokemon[], query: string, type: string /* '' = all */) => Pokemon[]` — trim; `/^#?\d+$/` → exact `id === Number(digits)`; else case-insensitive substring of `name`; type filter ANDed; input order kept.
  - `MAX_TEAM = 6`
  - `addToTeam(team: number[], p: Pokemon) => {team: number[], message: string}` — full check first (`Your team is full (6/6).`), then duplicate (`${p.name} is already in your team.`), else append (`${p.name} joined your team.`). Never mutates input.
  - `removeFromTeam(team: number[], id: number) => number[]`
  - `sanitizeTeam(raw: unknown) => number[]` — keep integers 1–151, dedupe keeping first, max 6; non-array → `[]`.
  - `parseShareIds(param: string | null) => number[] | null` — split on `,`, keep entries matching `/^\d+$/` with value 1–151, dedupe, first 6; returns `null` when nothing valid (caller then leaves team untouched).
  - `shareLink(origin: string, team: number[]) => string` → `${origin}/team?ids=6,130,25`.
  - `totalStats(p) => number`
  - `compareStats(a: Pokemon, b: Pokemon) => {verdict: string, rows: {label: string, left: number, right: number, winner: 'left'|'right'|null, diff: number}[]}` — rows for STATS then `Total`; verdict `${winnerName} has the higher total (+${diff})` or `Same total`.
  - `teamAnalysis(members: Pokemon[], chart) => {rows: {type: string, cells: number[], weak: number, resist: number}[], threats: string[], notCovered: string[]}` — rows in TYPE_ORDER; threats = types with `weak >= 2 && weak > resist`, sorted weak desc then TYPE_ORDER; notCovered = defending types `d` (TYPE_ORDER) such that no attacking type among the members' own types has `multiplier(att, [d]) === 2`.

- [ ] **Step 1: Failing tests** (tiny in-test Pokémon objects; real chart fixture):
```js
// search: list has bulbasaur(1), pikachu(25), magmar(126), mr-mime(122,'Mr. Mime',psychic/fairy)
assert.deepEqual(ids(searchPokemon(list,'25','')), [25]);
assert.deepEqual(ids(searchPokemon(list,'#025','')), [25]);
assert.deepEqual(ids(searchPokemon(list,'1','')), [1]);
assert.deepEqual(ids(searchPokemon(list,'MIME','')), [122]);
assert.deepEqual(ids(searchPokemon(list,'','fairy')), [122]);
assert.deepEqual(ids(searchPokemon(list,'pika','fire')), []);
// add
assert.deepEqual(addToTeam([1,2,3,4,5,6], pika), {team:[1,2,3,4,5,6], message:'Your team is full (6/6).'});
assert.deepEqual(addToTeam([1,2,3,4,5,25], pika).message, 'Your team is full (6/6).');
assert.deepEqual(addToTeam([25], pika), {team:[25], message:'Pikachu is already in your team.'});
assert.deepEqual(addToTeam([1], pika), {team:[1,25], message:'Pikachu joined your team.'});
// share / sanitize
assert.equal(parseShareIds(''), null); assert.equal(parseShareIds('abc'), null); assert.equal(parseShareIds(null), null);
assert.deepEqual(parseShareIds('0,152,25,x,25,6'), [25,6]);
assert.deepEqual(parseShareIds('1,2,3,4,5,6,7,8'), [1,2,3,4,5,6]);
assert.deepEqual(sanitizeTeam('nope'), []); assert.deepEqual(sanitizeTeam([3,3,'4',200,1.5,9]), [3,9]);
assert.equal(shareLink('http://h:3000',[6,130,25]), 'http://h:3000/team?ids=6,130,25');
// compare: raichu total 485, pikachu 320
assert.equal(compareStats(raichu,pika).verdict, 'Raichu has the higher total (+165)');
assert.equal(compareStats(pika,pika).verdict, 'Same total');
// row with left 110 right 90 → winner 'left', diff 20; equal → winner null, diff 0
// analysis: team = [charizard(fire/flying), gyarados(water/flying), pikachu(electric)]
// electric row: cells [2,4,0.5], weak 2, resist 1 → threat; rock row: cells [4,1,1] weak 1 → not a threat
assert.deepEqual(a.threats, ['electric']);
assert.deepEqual(a.notCovered, ['normal','electric','poison','psychic','ghost','dragon','dark','fairy']);
// ordering: members [water],[water],[ground] → grass weak 3, electric weak 2 (resist 1)
assert.deepEqual(teamAnalysis([w1,w2,g1],chart).threats, ['grass','electric']);
```
  Also assert `teamAnalysis([],chart).threats` is `[]` and that a team where every type is hit 2× by some member type yields `notCovered` `[]`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement the exports.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: search, team, compare and analysis logic`.

### Task 3: Data build, server, start.sh

**Files:**
- Create: `server/build-data.js`, `server/server.js`, `start.sh` (executable), `.gitignore` (`data/`, `node_modules/`)
- Test: `tests/build-data.test.js`, `tests/server.test.js`

**Interfaces:**
- Produces:
  - `server/build-data.js`: `normalizePokemon(pokemonJson, speciesJson) => Pokemon` (artwork → `/artwork/<id>.png`; height/10, weight/10; English `names` → name, English `genera` → genus, first English `flavor_text_entries` with `\s+`→single space → flavor; abilities sorted by slot, names title-cased from slug with `-`→space), `normalizeType(typeJson) => {name, double_damage_to, half_damage_to, no_damage_to}` (names only), `buildData(apiBase: string) => Promise<{pokemon: Pokemon[], typeChart: TypeChart}>` (ids 1–151 and the 18 TYPE_ORDER types, ≤10 concurrent fetches), `loadData(apiBase, cacheFile) => Promise<data>` (reads cache if valid JSON with 151 pokemon, else builds and writes).
  - `server/server.js`: `createServer({data, publicDir, artworkDir, apiBase}) => http.Server`; when run as main: `loadData` then listen on `PORT||3000`, log `Listening on http://localhost:3000`.
  - HTTP: `GET /api/data` → JSON data; `GET /artwork/<id>.png` (id 1–151) → disk cache in `data/artwork/` else fetched from `${mediaBase}/media/sprites/pokemon/other/official-artwork/<id>.png` (derive from the pokemon's artwork URL origin), saved, served `image/png`; `GET /js/*`, `/css/*`, `/favicon.svg` → static from `public/` (404 if missing, no path traversal); any other GET → `public/index.html`.
  - `start.sh`: `cd "$(dirname "$0")" && exec node server/server.js`.

- [ ] **Step 1: Failing tests.** `build-data.test.js` uses trimmed real JSON fixtures saved from the local API for pokemon/species 122 and type fire: asserts `name==='Mr. Mime'`, `slug==='mr-mime'`, `types` `['psychic','fairy']`, `stats['special-attack']===100`, `height===1.3`, `weight===54.5`, `genus==='Barrier Pokémon'`, no `\f`/`\n` in flavor, `artwork==='/artwork/122.png'`, and that a past_types-bearing fixture (35 Clefairy) yields `['fairy']`. `server.test.js` starts `createServer` on port 0 with a 2-Pokémon stub `data` and a temp artworkDir pre-seeded with `1.png`: `/api/data` JSON 200; `/team/analysis`, `/compare?left=a&right=b`, `/pokemon/mr-mime` → 200 HTML containing `<div id="app">`; `/js/nope.js` → 404; `/js/../../server/server.js` → 404; `/artwork/1.png` → 200 `image/png`; `/artwork/999.png` → 404.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement. Minimal `public/index.html` (nav: Pokédex `/`, Types `/types`, Compare `/compare`, Team `/team`; `<div id="app">`; `<script type="module" src="/js/app.js">`; `/css/style.css`).
- [ ] **Step 4:** `npm test` → PASS. Then `./start.sh &` (first run builds cache), `curl -s localhost:3000/api/data | node -e "...print pokemon.length, typeChart keys"` → `151 18`; `curl -sI localhost:3000/artwork/6.png` → 200 image/png; restart → starts in <1s from cache.
- [ ] **Step 5:** Commit `feat: data cache and server`.

### Task 4: SPA shell, Pokédex and detail views

**Files:**
- Create: `public/js/views.js`, `public/js/app.js`, `public/css/style.css`
- Test: `tests/views-dex.test.js`

**Interfaces:**
- Consumes: logic exports, `Pokemon`, `TypeChart`.
- Produces (`views.js`, all return HTML strings):
  - `escapeHtml(s) => string`, `typeChip(type) => string` (`<a class="chip type-<t>" href="/types/<t>">Fire</a>`), `dexNumber(id) => '#001'`
  - `renderDex(list: Pokemon[], query: string, type: string) => string` — search `<input id="search">`, `<select id="type-filter">` (All + 18), grid of cards (`<a href="/pokemon/<slug>">` with artwork `<img src loading="lazy" alt=name>`, number, name, chips); empty → `<p>No Pokémon match your search.</p><button id="clear-filters">Clear filters</button>`.
  - `renderDetail(p: Pokemon | undefined, chart, message: string) => string` — not found → `Pokémon not found` + link `/`; else all spec fields, stat bars (width = stat/255), Total, `matchupGroups` under `<h3>` labels, `<button id="add-to-team">Add to team</button>` followed by `<p id="add-message" role="status">message</p>`, link `Compare` → `/compare?left=<slug>`.
- `app.js`: fetch `/api/data` once; `route(pathname, search)` dispatcher; intercept same-origin `<a>` clicks → `history.pushState` + render; `popstate`; storage keys `kanto.team` (JSON ids, read via `sanitizeTeam`) and `kanto.teamName`. Dex query/type kept in module state (survive navigation back) and re-render only the grid on input so the search box keeps focus. Add button → `addToTeam`, save, re-render detail with message. Sets `document.title`.
- CSS: type colours for 18 types, responsive card grid, highlight class `.win`, layout readable on mobile. No external fonts.

- [ ] **Step 1: Failing tests**: `renderDex` with a list where nothing matches contains `No Pokémon match your search.` and `Clear filters`; with matches contains `href="/pokemon/mr-mime"` and `#122`; a Pokémon named `<b>X</b>` renders escaped; `renderDetail(charizard, chart, 'Charizard joined your team.')` contains `>4×<`, `Add to team`, the message, `Sp. Atk`, and no `>1×<`; `renderDetail(undefined)` contains `Pokémon not found`.
- [ ] **Step 2:** FAIL. **Step 3:** implement. **Step 4:** `npm test` PASS; start server, `curl localhost:3000/pokemon/pikachu` returns shell; `node --check public/js/app.js`.
- [ ] **Step 5:** Commit `feat: pokedex and detail pages`.

### Task 5: Types and compare views

**Files:** Modify `public/js/views.js`, `public/js/app.js`; Test `tests/views-types-compare.test.js`

**Interfaces:**
- `renderTypes(type: string | undefined, list, chart) => string` — chips for all 18 types; undefined → just the list; unknown → `Type not found`; else Attacking (`2× damage to`, `½× damage to`, `0× damage to`) and Defending (`2× damage from`, `½× damage from`, `0× damage from`) with chips or `None`, then cards of Pokémon having it.
- `renderCompare(left: Pokemon|undefined, right: Pokemon|undefined, list) => string` — two `<select>`s (`id="compare-left"`, `id="compare-right"`, blank option + 151 by number); each missing side shows `Choose a Pokémon.`; both → artworks + names, `<p class="verdict">`, table rows `HP…Speed, Total`; winner cell `class="win"` text `110 +20`; loser/equal plain number. No type chips.
- `app.js`: select change → `history.replaceState` to `/compare?left=…&right=…` (omit empty) and re-render.

- [ ] **Step 1: Failing tests**: `renderCompare(raichu,pikachu)` contains `Raichu has the higher total (+165)` and `class="win"`; equal pair → `Same total` and no `class="win"`; `renderCompare(undefined,pika)` contains exactly one `Choose a Pokémon.` and no verdict; output never contains `chip`. `renderTypes('fire',…)` contains `Water` under defending 2×; `renderTypes('nope')` → `Type not found`.
- [ ] **Steps 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat: types and compare pages`.

### Task 6: Team and analysis views

**Files:** Modify `public/js/views.js`, `public/js/app.js`; Test `tests/views-team.test.js`

**Interfaces:**
- `renderTeam(members: Pokemon[], teamName: string, origin: string) => string` — `<label>Team name <input id="team-name" maxlength="20" value=…></label>`; empty → `Your team is empty.` + `<a href="/">Browse the Pokédex</a>`; else counter `${n}/6`, six slots (member: artwork, number, name, chips, `<button class="remove" data-id>Remove</button>`; empty: `<a href="/">Empty slot</a>`), `<label>Share link <input readonly id="share-link" value=shareLink(...)></label>`, `<a href="/team/analysis">Analyse weaknesses</a>`.
- `renderAnalysis(members, chart) => string` — empty → `Add Pokémon to your team to see its weaknesses.` + link `/`; else `<h2>Major threats</h2>` chips or `No major threats.`, `<h2>Not covered</h2>` chips or `Every type is covered.`, table: header `Type`, member names, `Weak`, `Resist`; cells `formatMultiplier`.
- `app.js`: on `/team` with `ids` param → `parseShareIds`; non-null → save team, then `history.replaceState(null,'','/team')`; team name input → save trimmed-to-20 value, empty string → `My team` on load; Remove → `removeFromTeam`, save, re-render.

- [ ] **Step 1: Failing tests**: empty team → `Your team is empty.`/`Browse the Pokédex` and no `Empty slot`; 4 members → `4/6`, two `Empty slot`, share link `http://x/team?ids=…` in order, `Analyse weaknesses`; analysis of the Task 2 team contains `Major threats`, an `Electric` threat chip, `Weak`, `Resist`, `4×`; analysis of `[]` → the empty message; team with no threats → `No major threats.`.
- [ ] **Steps 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat: team and analysis pages`.

### Task 7: End-to-end verification

- [ ] Fresh start: `rm -rf data && ./start.sh` → listens on 3000; every route returns 200 HTML; `/api/data` has 151 Pokémon, Clefairy types `['fairy']`, Mr. Mime name `Mr. Mime`.
- [ ] With PokéAPI images fetched, all 151 `/artwork/<id>.png` return 200 (prefetch in background after start so later use needs no API).
- [ ] Run `npm test` → all PASS. Commit any fixes.
