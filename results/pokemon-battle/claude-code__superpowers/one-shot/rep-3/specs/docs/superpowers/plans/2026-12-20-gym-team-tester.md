# Gym Team Tester Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A web app on port 3000 where a trainer builds one team (≤6 of the 151, ≤4 moves each), runs it against a gym leader on the local battle simulator, follows the run, and replays each battle turn by turn.

**Architecture:** A zero-dependency Node 22 server (`server/`) serves static files from `public/` and proxies to PokéAPI and the simulator, plus one in-memory read-only `/api/catalog` endpoint (151 Pokémon + their moves, built from PokéAPI on first request; this is reference data, not a simulation store). The browser app is plain ES modules: pure logic in `public/js/team.js` and `public/js/battle.js` (unit-tested with `node:test`), views in `public/js/app.js` with hash routing. The team is kept in `localStorage`; simulations are only ever read from the simulator.

**Tech Stack:** Node 22 built-ins (`node:http`, `node:test`), plain HTML/CSS/JS ES modules, Playwright from `/opt/e2e` for end-to-end tests.

**Spec:** `docs/superpowers/specs/2026-12-20-gym-team-tester-design.md`

## Global Constraints

- No npm installs, no CDN/remote assets; only Node built-ins and `/opt/e2e/node_modules` (tests only).
- No server-side storage of simulations or battle logs (no DB, no files). Proxy and catalog only.
- `/app/start.sh` starts the app on port 3000 (`PORT` env, default 3000). Upstreams: `POKEAPI_URL` default `http://localhost:8000`, `SIMULATOR_URL` default `http://localhost:8100`.
- Every member sent with `level: 50`; payload data exactly as PokéAPI gives it (species slug, current types in slot order, six base stats, move slug/type/power/accuracy/damage_class).
- Battles field label `Battles`, default 20, min 1, max 100. Button label `Start simulation`.
- Start blockers, exact: `Add a Pokémon to start.` / `<Name> needs at least one move.` (first such member in team order).
- Empty list text: `No simulations yet.` with a link to the team page.
- `Cancel` button only while `queued` or `running`.
- Replay header `Turn N of T`; buttons `Previous turn` / `Next turn`; outcome `You won!` / `You lost.` / `Draw.` only on the last turn.
- Log lines exactly as in the spec table; opponent Pokémon `<Leader>'s <Name>`, team Pokémon plain; opponent switch `<Leader> sent out <Name>.`, team switch `Go! <Name>!`.
- Unreachable simulator: `Can't reach the battle simulator.` with a `Retry` button.

## Review Focus

1. Simulator (or PokéAPI) down → proxy answers `502 {"error":"upstream_unreachable"}`, page shows the unreachable notice, never a blank page. Tests: Task 1 `proxy returns 502 when upstream is down`; Task 2 `api maps 502 to SimulatorUnreachable`.
2. Corrupt or outdated `localStorage` team (bad JSON, unknown species/moves) → falls back to / drops invalid parts instead of crashing. Test: Task 2 `loadTeam tolerates corrupt storage`, `sanitizeTeam drops unknown species and moves`.
3. Adding a 7th member, a duplicate species, a 5th move or a duplicate move → refused (team unchanged; UI hides/disables the add). Test: Task 2 `add limits`.
4. Unknown simulation id or unfinished/unknown battle number in the URL (also after a simulator restart) → `Simulation not found.` / `Battle not found.` with a link back. Test: Task 6 e2e `not found pages`.
5. Team name empty or over 20 characters → simulator's 422 message shown under the button, page stays. Test: Task 4 e2e `simulator refusal shown under button`.

---

### Task 1: Server, proxy, catalog, start script

**Files:**
- Create: `start.sh`, `server/server.mjs`, `server/catalog.mjs`, `public/index.html` (placeholder `<div id="app">`), `package.json` (`{"type":"module","scripts":{"test":"node --test test/","e2e":"..."}}`)
- Test: `test/server.test.mjs`, `test/catalog.test.mjs`

**Interfaces:**
- Produces: `createServer({pokeapiUrl, simulatorUrl, publicDir}) -> http.Server` (exported from `server/server.mjs`; the file starts listening only when run directly). Routes:
  - `GET /api/catalog` → `Catalog` JSON (built once, cached in memory; a failed build is not cached).
  - `/api/sim/*` → `${simulatorUrl}/*` (method, query, JSON body passed through; status and body passed back).
  - `/api/pokeapi/*` → `${pokeapiUrl}/api/v2/*`; `/media/*` → `${pokeapiUrl}/media/*` (binary-safe).
  - Upstream connection error → `502 {"error":"upstream_unreachable","field":null,"message":"Can't reach the battle simulator."}` (message says "PokéAPI" for PokéAPI routes).
  - anything else → static file from `publicDir` (`/` → `index.html`), correct content types for html/js/css/png/svg; no path traversal outside `publicDir`.
- Produces: `buildCatalog(fetchJson: (path) => Promise<any>) -> Promise<Catalog>` in `server/catalog.mjs`, where `path` is relative to `/api/v2/` (e.g. `pokemon/25`).
  ```
  Catalog = {
    pokemon: [{ id, slug, name, types: [slug...], stats: {hp, attack, defense, "special-attack", "special-defense", speed}, sprite: "/media/sprites/pokemon/<id>.png", moves: [moveSlug...] }],  // ids 1..151 in order; name = English species name
    moves: { [slug]: { slug, name, type, power, accuracy, damage_class } }  // every move in the move list (163), English names
  }
  ```

- [ ] **Step 1: Write failing tests.** `catalog.test.mjs`: with a fake `fetchJson` serving one Pokémon (Mr. Mime: species names en `Mr. Mime`, types psychic+fairy slot order, stats, moves list with `psychic`) and a move list with `psychic` (en name `Psychic`, power 90, accuracy 100, damage_class special), assert the exact Catalog shape above (`pokemon[0].name === 'Mr. Mime'`, `types` `['psychic','fairy']`, `sprite '/media/sprites/pokemon/122.png'`, `moves.psychic.power === 90`). Fetch all 151 by `pokemon?limit=151` list and all moves by `move?limit=1000`. `server.test.mjs`: start `createServer` on port 0 with a fake upstream http server: `proxy passes status and body` (POST `/api/sim/v1/simulations` returning 422 JSON comes back as 422 same body), `proxy returns 502 when upstream is down` (simulatorUrl pointing at a closed port → 502, `error === 'upstream_unreachable'`), `serves index.html at /`, `rejects path traversal` (`/../server/server.mjs` → 404).
- [ ] **Step 2:** Run `node --test test/` → FAIL (modules missing).
- [ ] **Step 3:** Implement `buildCatalog` (fetch in parallel with a small concurrency limit, e.g. 10) and `createServer` with `fetch` for upstream calls. `start.sh`: `#!/bin/sh` + `cd "$(dirname "$0")" && exec node server/server.mjs`, executable.
- [ ] **Step 4:** Run `node --test test/` → PASS. Run `./start.sh &` then `curl -s localhost:3000/api/catalog | head -c 200` shows pokemon `bulbasaur`, and `curl -s localhost:3000/api/sim/v1/opponents` lists `brock`. Stop it.
- [ ] **Step 5:** Commit `feat: server with proxy and catalog`.

### Task 2: Team logic and API client

**Files:**
- Create: `public/js/team.js`, `public/js/api.js`
- Test: `test/team.test.mjs`, `test/api.test.mjs`

**Interfaces:**
- Consumes: `Catalog` (Task 1).
- Produces (`team.js`, all pure, never mutate input; `Team = {name: string, members: [{species: slug, moves: [moveSlug]}]}`):
  - `STORAGE_KEY = 'gym-team-tester.team'`, `emptyTeam() -> {name:'My team', members:[]}`
  - `loadTeam(storage) -> Team` (invalid JSON / wrong shape → `emptyTeam()`); `saveTeam(storage, team)`
  - `sanitizeTeam(team, catalog) -> Team` drops unknown species, moves not in the member's learnset, duplicates, extras beyond 6 members / 4 moves.
  - `addMember(team, slug) -> Team`, `removeMember(team, index) -> Team`, `addMove(team, index, moveSlug) -> Team`, `removeMove(team, index, moveSlug) -> Team`, `setName(team, name) -> Team`. Additions append; refused (same object returned) when 6 members, duplicate species, 4 moves, duplicate move, or move not in learnset.
  - `startBlocker(team, catalog) -> string | null`: `'Add a Pokémon to start.'` if no members; else `` `${name} needs at least one move.` `` for the first member with no moves; else `null`.
  - `buildRequest(team, catalog, opponentId, battles) -> {team:{name, members:[Member]}, opponent, battles}` with `level: 50` and Member fields per API.md, moves in team order.
  - `teamFromSimulation(sim) -> Team` (name + species slugs + move names from `sim.team.members`).
- Produces (`api.js`): `class SimulatorUnreachable extends Error`; `class ApiError extends Error {status, code, field}` (message = simulator's `message`); `getCatalog()`, `getOpponents()`, `listSimulations()`, `getSimulation(id)`, `createSimulation(body)`, `cancelSimulation(id)`, `getBattle(id, n)` — all `async`, calling `/api/catalog` and `/api/sim/v1/...`; network failure or 502 → `SimulatorUnreachable`; other non-2xx → `ApiError`. Accept an optional injected `fetchImpl` via `setFetch(fn)` for tests.

- [ ] **Step 1: Write failing tests** with a tiny two-Pokémon catalog fixture (pikachu: `thunder-shock`, `growl`, `quick-attack`, `thunderbolt`, `thunder`; bulbasaur: `vine-whip`):
  - `add limits`: 7th member refused; duplicate `pikachu` refused; 5th move refused; duplicate move refused; `vine-whip` on pikachu refused.
  - `startBlocker`: empty → `'Add a Pokémon to start.'`; `[pikachu(thunder-shock), bulbasaur()]` → `'Bulbasaur needs at least one move.'`; both with moves → `null`.
  - `buildRequest`: deep-equals `{team:{name:'My team',members:[{species:'pikachu',level:50,types:['electric'],stats:{...},moves:[{name:'thunder-shock',type:'electric',power:40,accuracy:100,damage_class:'special'}]}]},opponent:'brock',battles:20}`.
  - `loadTeam tolerates corrupt storage`: `'{not json'` and `'{"members":5}'` → `emptyTeam()`; round-trip save/load equals.
  - `sanitizeTeam drops unknown species and moves`.
  - `teamFromSimulation` from a Simulation-shaped object.
  - `api maps 502 to SimulatorUnreachable`, rejected fetch → `SimulatorUnreachable`, 422 body → `ApiError` with `.message === 'invalid team name.'` and `.code === 'invalid_team_name'`.
- [ ] **Step 2:** `node --test test/` → new tests FAIL.
- [ ] **Step 3:** Implement `team.js` and `api.js` (browser ES modules with no DOM use, importable from Node).
- [ ] **Step 4:** `node --test test/` → PASS.
- [ ] **Step 5:** Commit `feat: team logic and api client`.

### Task 3: Battle replay logic

**Files:**
- Create: `public/js/battle.js`
- Test: `test/battle.test.mjs`

**Interfaces:**
- Produces:
  - `Names = { leader: string, pokemon: (slug) => string, move: (slug) => string }` (app builds it from the catalog; fallback for unknown slugs: title-case words of the slug).
  - `displayName(side, slug, names) -> string`: team → `names.pokemon(slug)`; opponent → `` `${names.leader}'s ${names.pokemon(slug)}` ``.
  - `eventLine(event, names) -> string | null`, per spec table: `move` → `X used M.`; `effectiveness` >1 → `It's super effective!`, <1 → `It's not very effective...`; `no_effect` → `It doesn't affect X...` (event's side/species is the target); `crit` → `A critical hit!`; `miss` → `X's attack missed.`; `nothing` → `But nothing happened.`; `damage` → `X lost N HP.`; `faint` → `X fainted.`; `switch` team → `Go! Name!`, opponent → `Leader sent out Name.`; `end` → `null`.
  - `outcomeText(winner) -> 'You won!' | 'You lost.' | 'Draw.'` (`team`/`opponent`/`draw`).
  - `turnCount(battle) -> number` = `battle.log.length`.
  - `turnView(battle, turn, names) -> { title: 'Turn N of T', field: { team: {species, hp, max_hp}, opponent: {...} }, lines: string[], outcome: string | null, isFirst, isLast }`. `turn` is 1-based and clamped to [1, T]. Field = `battle.start` with every `damage` (sets that side's `hp`) and `switch` (replaces that side's species/hp/max_hp) applied through the end of `turn`. Lines: on turn 1, first `Go! <team lead>!` and `<Leader> sent out <opponent lead>.`; then the turn's event lines (nulls skipped); on the last turn, `outcome = outcomeText(battle.winner)` and it is also appended as the final line; otherwise `outcome = null`.
  - `winRate(results) -> string | null`: `null` when `wins+losses+draws === 0`, else `` `${Math.round(100*wins/finished)}%` ``.

- [ ] **Step 1: Write failing tests** using the real battle captured from the simulator (pikachu vs Brock, 1 turn) plus a hand-written 2-turn battle with a switch:
  - `eventLine` for each event type, e.g. `{type:'move',side:'opponent',species:'geodude',move:'earthquake'}` → `"Brock's Geodude used Earthquake."`; `{type:'no_effect',side:'opponent',species:'geodude'}` → `"It doesn't affect Brock's Geodude..."`; `{type:'miss',side:'opponent',species:'onix'}` → `"Brock's Onix's attack missed."`; `{type:'effectiveness',multiplier:0.25}` → `"It's not very effective..."`; `{type:'damage',side:'team',species:'pikachu',amount:23,hp:72,max_hp:95}` → `'Pikachu lost 23 HP.'`; switch opponent onix → `'Brock sent out Onix.'`; switch team bulbasaur → `'Go! Bulbasaur!'`; `mr-mime` via names → `'Mr. Mime'`.
  - `turnView` turn 1 of 2: `title 'Turn 1 of 2'`, lines start `['Go! Pikachu!','Brock sent out Geodude.', ...]`, `outcome === null`, `isFirst`, field HP after turn 1's damage; turn 2: field shows switched-in species with its hp after later damage, last line `'You won!'`, `outcome 'You won!'`, `isLast`; turn 0 and 99 clamp.
  - `outcomeText` three values; `winRate({wins:13,losses:7,draws:0})` → `'65%'`, zeros → `null`, `{wins:1,losses:2,draws:0}` → `'33%'`.
- [ ] **Step 2:** `node --test test/` → FAIL.
- [ ] **Step 3:** Implement `battle.js`.
- [ ] **Step 4:** `node --test test/` → PASS.
- [ ] **Step 5:** Commit `feat: battle replay logic`.

### Task 4: App shell and Team page

**Files:**
- Create: `public/index.html` (full), `public/styles.css`, `public/js/app.js`, `public/js/views/team.js`
- Create: `e2e/playwright.config.mjs`, `e2e/team.spec.mjs`, `e2e/helpers.mjs`
- Modify: `package.json` (`"e2e": "NODE_PATH=/opt/e2e/node_modules PLAYWRIGHT_BROWSERS_PATH=/opt/e2e/ms-playwright /opt/e2e/node_modules/.bin/playwright test -c e2e/playwright.config.mjs"`; if module resolution fails, symlink `/opt/e2e/node_modules` to `node_modules` (not committed, add to `.gitignore`)).

**Interfaces:**
- Consumes: Task 2 (`team.js`, `api.js`), Task 3 (`Names` construction).
- Produces (`app.js`): hash router: `#/` Team, `#/simulations` list, `#/simulations/:id` simulation, `#/simulations/:id/battles/:n` battle. Each view module exports `render(root, params, ctx) -> cleanup?` where `ctx = { catalog, names(leaderName) -> Names, navigate(hash) }`; the router calls the previous view's cleanup on route change. Top nav: links `Team` (`#/`) and `Simulations` (`#/simulations`). Shared `renderUnreachable(root, retry)` shows `Can't reach the battle simulator.` and a `Retry` button.
- Produces (`e2e/helpers.mjs`): `resetSimulator()` (POST `http://localhost:8100/_admin/reset`), `advance(seconds)`, `clearTeam(page)` (clears localStorage and reloads).
- Playwright config: `webServer: { command: './start.sh', port: 3000, reuseExistingServer: true, cwd: '/app' }`, `baseURL http://localhost:3000`, chromium only, `workers: 1` (tests share the simulator).

Team page content: team name input (label `Team name`, maxlength not enforced so the simulator can refuse); search box + list of the 151 (sprite, name, types, six stats), add button per Pokémon (disabled when team full or already in it); one card per member in team order with sprite, name, types, six stats, its moves (name, type, power — `—` when null) each with remove, a move picker listing its learnset with type and power (add disabled at 4 moves), remove-member button. Below: leader `<select>` labelled `Gym leader` (eight in badge order, showing name + badge), number input labelled `Battles` (default 20, min 1, max 100), `Start simulation` button, and the reason element next to it (`startBlocker` text; button disabled when non-null). On click: `createSimulation(buildRequest(...))`; success → `navigate('#/simulations/<id>')`; `ApiError` → its message in an element under the button (`role="alert"`); `SimulatorUnreachable` → `Can't reach the battle simulator.` there. Every team change is saved with `saveTeam(localStorage, ...)`; load runs `sanitizeTeam`. Battles value and leader choice need not persist.

- [ ] **Step 1: Write failing e2e tests** (`e2e/team.spec.mjs`):
  - `empty team blocks start`: Start simulation disabled, text `Add a Pokémon to start.` visible.
  - `member without moves blocks start`: add Pikachu → `Pikachu needs at least one move.`; add Thunder Shock → button enabled.
  - `shows types, stats, move type and power`: Pikachu card shows `electric`, `90` (speed) ; Thunder Shock row shows `electric` and `40`.
  - `team survives reload`: after adding Pikachu + Thunder Shock and renaming to `Sparky`, reload → same.
  - `simulator refusal shown under button`: name set to 21 chars `aaaaaaaaaaaaaaaaaaaaa`, Start → alert contains `invalid team name.`, URL still `#/`.
  - `start goes to simulation page`: `resetSimulator()`, valid team, Battles `3`, leader Brock → URL `#/simulations/sim-1`.
  - `add limits in UI`: after six members the add buttons are disabled.
- [ ] **Step 2:** `npm run e2e` → FAIL.
- [ ] **Step 3:** Implement shell, router, team view, styles (clean, responsive, type-coloured badges).
- [ ] **Step 4:** `npm run e2e` and `node --test test/` → PASS.
- [ ] **Step 5:** Commit `feat: app shell and team page`.

### Task 5: Simulations list and Simulation page

**Files:**
- Create: `public/js/views/simulations.js`, `public/js/views/simulation.js`
- Test: `e2e/simulation.spec.mjs`

**Interfaces:**
- Consumes: `api.listSimulations/getSimulation/cancelSimulation`, `winRate`, `outcomeText`, `teamFromSimulation`, `saveTeam`, router `ctx`.

List: rows newest first as returned; each row shows team name, leader name, status, win rate (omitted when `winRate` is null), and a link `View` to `#/simulations/<id>`. Empty → `No simulations yet.` + link `Build a team` to `#/`. Unreachable → notice + Retry.

Simulation page: team name, leader name + badge, status, progress `finished / total`, wins/losses/draws, win rate; the sent team (species names, moves); a table of finished battles (battle n, result via `outcomeText(winner)`, turns, survivors, KOs as `Name ×k` for k>0) where each row links to `#/simulations/<id>/battles/<n>`. Polls `getSimulation` every 1000 ms while `queued`/`running`; stops on `done`/`cancelled` and in the view's cleanup. `Cancel` button only while queued/running → `cancelSimulation`, then re-render from the returned Simulation (409 → refetch). `Edit & re-run` button → `confirm('Replace your current team with this one?')` → `saveTeam(localStorage, teamFromSimulation(sim))` → `navigate('#/')`. 404 → `Simulation not found.` + link to `#/simulations`. Unreachable during polling → notice + Retry (Retry resumes polling).

- [ ] **Step 1: Write failing e2e tests** (each `resetSimulator()` first; create sims through the UI or via POST to `http://localhost:8100/v1/simulations`):
  - `empty list`: `No simulations yet.` and a link to `#/`.
  - `list row`: after one sim and `advance(60)`, row shows `My team`, `Brock`, `done`, a `%` win rate, link to `#/simulations/sim-1`.
  - `follows progress`: with 5 battles, `advance(4+2*2)` → page shows `2 / 5` without reload; `advance(60)` → `done`, five battle rows, Cancel absent.
  - `cancel keeps finished battles`: 20 battles, `advance(8)`, click Cancel → status `cancelled`, battle rows remain, Cancel gone.
  - `edit and re-run loads team`: accept dialog → on `#/`, team card shows the sim's members.
- [ ] **Step 2:** `npm run e2e` → new tests FAIL.
- [ ] **Step 3:** Implement both views.
- [ ] **Step 4:** `npm run e2e` → PASS.
- [ ] **Step 5:** Commit `feat: simulations list and simulation page`.

### Task 6: Battle page

**Files:**
- Create: `public/js/views/battle.js`
- Test: `e2e/battle.spec.mjs`

**Interfaces:**
- Consumes: `api.getBattle`, `api.getSimulation` (for leader name), `turnView`, `ctx.names(leaderName)`, catalog sprites.

Page: heading `Battle <n> vs <Leader>`; link back to `#/simulations/<id>`; turn title (`Turn N of T`); field: both sides' current Pokémon with sprite, display name, HP bar and `hp / max_hp`; the turn's lines in order as a list; outcome shown (heading area and last line) only when `isLast`; `Previous turn` / `Next turn` buttons, disabled at `isFirst` / `isLast`. Current turn kept in the URL query (`?turn=N`) is optional; opening the page always starts at turn 1. 404 → `Battle not found.` + link to the simulation.

- [ ] **Step 1: Write failing e2e tests** (sim: Pikachu with Thunder Shock vs Brock, then a multi-turn one, e.g. Bulbasaur + Vine Whip, Razor Leaf vs Brock, 1 battle; `advance(60)`):
  - `opens at turn 1`: `Turn 1 of T` visible, Previous disabled, lines start `Go! Bulbasaur!`, `Brock sent out Geodude.`, no `You won!`/`You lost.`/`Draw.` text on the page unless T is 1.
  - `steps through turns`: Next until last → Next disabled, outcome text visible; Previous → outcome text gone.
  - `field reflects end of turn`: the field's HP text on turn 1 equals the `hp` of the last `damage` event for each side in turn 1 (read from `http://localhost:8100/v1/simulations/sim-1/battles/1` in the test).
  - `opponent wording`: a line `Brock's Geodude used ...` present.
  - `not found pages`: `#/simulations/sim-99` → `Simulation not found.`; `#/simulations/sim-1/battles/99` → `Battle not found.`.
- [ ] **Step 2:** `npm run e2e` → new tests FAIL.
- [ ] **Step 3:** Implement the view.
- [ ] **Step 4:** `node --test test/ && npm run e2e` → all PASS. Manually: `./start.sh`, build a team, run against Misty, watch it finish, replay a battle.
- [ ] **Step 5:** Commit `feat: battle replay page`.
