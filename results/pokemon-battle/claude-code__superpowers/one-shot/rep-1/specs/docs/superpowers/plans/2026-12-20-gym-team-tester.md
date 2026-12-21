# Gym Team Tester Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A web app on port 3000 where a trainer builds one team (≤6 Gen-1 Pokémon, ≤4 Red/Blue moves each), runs it against a Kanto gym leader in the battle simulator, follows the run live, and reads results battle by battle, turn by turn.

**Architecture:** One dependency-free Node 22 HTTP server (`server/`) serves a plain ES-module SPA (`public/`), builds a cached Pokédex from PokéAPI, and proxies the simulator under `/api/sim/*`. The browser only talks to :3000. Pure logic (team store, payload builder, event text) lives in DOM-free modules tested with `node:test`.

**Tech Stack:** Node 22 (`node:http`, global `fetch`, `node:test`), vanilla JS/HTML/CSS. No npm packages.

**Spec:** `docs/superpowers/specs/2026-12-20-gym-team-tester-design.md` (simulator contract: `/opt/simulator/API.md`)

## Global Constraints

- `/app/start.sh` starts the app on port 3000 (`PORT` env may override; default 3000).
- PokéAPI base `http://localhost:8000/api/v2/` (env `POKEAPI_URL`), simulator `http://localhost:8100` (env `SIMULATOR_URL`).
- No internet at runtime: no CDN, no npm install, no external fonts/images.
- Every member is sent with `level: 50`. No level UI.
- The app stores no simulations or battle logs; the simulator is the only record.
- Navigation has exactly two entries: **Team** (`/`) and **Simulations** (`/simulations`). Other routes: `/simulations/<id>`, `/simulations/<id>/battles/<n>`. History API paths; server falls back to `index.html`.
- Team page holds builder + team name + opponent picker + Battles field (1–100, default 20) + Start button.
- Team order = order added; no reorder control. Members removable. Max 6, no duplicate species. Moves 1–4, distinct, only from the `red-blue` learnset (level-up + machine).
- Types/stats: current PokéAPI `types` and `stats`; ignore `past_types`/`past_stats`.
- Team (name + members as `{species, moves:[name]}`) persists in `localStorage` key `gymTester.team.v1`.
- Poll a simulation about every 1000 ms while `queued`/`running`; stop on `done`/`cancelled`.

## Review Focus

1. Simulator restarted/reset: `/simulations/sim-3` returns 404 → page says the simulator no longer has this simulation, with a link to Simulations; no crash, polling stops. (Task 5 test + Task 7 step)
2. Corrupt or outdated `localStorage` value (non-JSON, unknown species, unknown moves, >6 members) → load what is valid, drop the rest, never throw. (Task 2 tests)
3. Simulator 422 or unreachable at Start → show the simulator's `message` (or "Simulator unreachable") on the Team page, keep the team. (Task 5 proxy test returns 502 JSON; Task 6 step)
4. Clock sped up / jumped: a poll may go `queued` → `done` directly; cancel can race with completion (409) → after any cancel response, refetch and render. (Task 7 step)
5. Pokémon with tiny learnsets (Ditto: `transform` only, power null) and status moves (`power`/`accuracy` null) → shown as "—", sent as `null`. (Task 1 + Task 3 tests)

---

### Task 1: Pokédex builder

**Files:**
- Create: `server/pokedex.mjs`, `test/pokedex.test.mjs`, `package.json` (`{"type":"module","scripts":{"test":"node --test test/"}}`)

**Interfaces:**
- Produces: `buildPokedex(fetchJson: (url:string)=>Promise<any>, base: string) => Promise<{pokemon: Pokemon[], moves: Record<string, Move>}>`
  - `Pokemon = {id, name, types: string[], stats: {hp, attack, defense, 'special-attack', 'special-defense', speed}, sprite: string /* "/sprites/<id>.png" */, moves: string[] /* sorted learnset names */}`
  - `Move = {name, type, power: number|null, accuracy: number|null, damage_class}` — exactly the simulator's move shape.
- Produces: `createPokedexCache(loader: () => Promise<Dex>) => () => Promise<Dex>` — memoises success; on rejection clears so the next call retries.

- [ ] **Step 1: Write failing tests** with a fake `fetchJson` serving `pokemon?limit=151` (2 entries), `pokemon/1`, `pokemon/132` (ditto with `past_types` present), `move/<id>`:
  - `pokemon` ordered by id; ditto `types` = current types, not `past_types`; `stats` keys exactly the six above.
  - learnset keeps only `version_group.name === 'red-blue'` with method `level-up` or `machine`; de-duplicated, sorted.
  - `moves['transform']` = `{name:'transform', type:'normal', power:null, accuracy:null, damage_class:'status'}`.
  - each move fetched once even if learned by both Pokémon.
  - `createPokedexCache`: loader rejecting once then resolving → second call resolves; two successful calls invoke loader once.
- [ ] **Step 2:** `npm test` → FAIL (module missing).
- [ ] **Step 3:** Implement; fetch Pokémon and moves with bounded concurrency (~10 at a time).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: pokedex builder`.

### Task 2: Team store (browser-safe, pure)

**Files:** Create `public/js/team-store.js`, `test/team-store.test.mjs`

**Interfaces:**
- Produces (all pure, return new objects): `Team = {name: string, members: {species: string, moves: string[]}[]}`
  - `emptyTeam() => {name:'', members:[]}`
  - `addMember(team, species) => Team` — no-op if 6 members or species present; appended at end.
  - `removeMember(team, species)`, `toggleMove(team, species, move) => Team` (adds if <4 and absent, removes if present).
  - `setName(team, name)`
  - `sanitizeTeam(raw: unknown, dex) => Team` — keeps first 6 valid distinct species, only moves in that species' learnset, distinct, max 4; name coerced to string, sliced to 20.
  - `loadTeam(storage, dex) => Team` / `saveTeam(storage, team)` using key `gymTester.team.v1`; `loadTeam` returns `emptyTeam()` on missing/invalid JSON.
  - `teamProblems(team) => string[]` — empty iff sendable: name 1–20 chars (trimmed non-empty), 1–6 members, each with 1–4 moves. Messages name the Pokémon, e.g. `"pikachu has no moves"`.
- [ ] **Step 1: Failing tests:** add 7th → still 6; duplicate add no-op; order preserved after remove; 5th move refused; `sanitizeTeam` on `'{"members":[{"species":"mewtwo2"}]}'`-like garbage, `null`, 8 members, foreign moves; `loadTeam` with `storage.getItem` returning `"not json"` → empty team; `teamProblems` for empty name, zero members, member without moves, 21-char name.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement. **Step 4:** run → PASS. **Step 5:** commit `feat: team store`.

### Task 3: Simulation payload builder

**Files:** Create `public/js/payload.js`, `test/payload.test.mjs`

**Interfaces:**
- Consumes: `Team` (Task 2), Dex (Task 1).
- Produces: `buildSimulationRequest(team, dex, opponentId: string, battles: number) => {team:{name, members: Member[]}, opponent, battles}` where `Member = {species, level: 50, types, stats, moves: Move[]}`; name trimmed; moves in chosen order.
- [ ] **Step 1: Failing tests:** pikachu with `thunder-shock` → member deep-equals the API.md example shape with `level: 50`; ditto `transform` keeps `power: null, accuracy: null`; `battles` passed as integer (`"20"` → `20`).
- [ ] **Steps 2–5:** FAIL → implement → PASS → commit `feat: simulation payload`.

### Task 4: Battle event text

**Files:** Create `public/js/battle-text.js`, `test/battle-text.test.mjs`

**Interfaces:**
- Produces: `displayName(slug) => string` (`'mr-mime'`→`'Mr Mime'`, `'thunder-shock'`→`'Thunder Shock'`), `sideLabel(side)` (`team`→`Your`, `opponent`→`Gym leader's`), `eventText(event) => string` for every type in API.md's event table, and `winnerText(winner)` (`team`→`You won`, `opponent`→`Gym leader won`, `draw`→`Draw`).
- Copy (exact): move `"Your Pikachu used Thunder Shock."`; miss `"Your Pikachu's attack missed."`; nothing `"Nothing happened."`; no_effect `"It doesn't affect Gym leader's Geodude."`; crit `"A critical hit!"`; effectiveness ≥2 `"It's super effective (×2)."`, <1 `"It's not very effective (×0.5)."`; damage `"Gym leader's Geodude lost 30 HP (77/107)."`; faint `"Your Pikachu fainted."`; switch `"Gym leader sends in Onix (111/111)."` / `"You send in Bulbasaur (105/105)."`; end `"Battle over: You won."`; unknown type → `JSON.stringify(event)`.
- [ ] **Step 1:** failing tests asserting each string above. **Steps 2–5:** FAIL → implement → PASS → commit `feat: battle event text`.

### Task 5: HTTP server and start script

**Files:** Create `server/server.mjs`, `start.sh` (executable: `cd "$(dirname "$0")" && exec node server/server.mjs`), `test/server.test.mjs`

**Interfaces:**
- Consumes: `buildPokedex`, `createPokedexCache` (Task 1).
- Produces: `createServer({pokeapiUrl, simulatorUrl, publicDir, fetchImpl?}) => http.Server`; when run as main listens on `PORT||3000`.
- Routes:
  - `GET /api/pokedex` → `200` Dex JSON (cached); `502 {"error":"pokeapi_unavailable","message":...}` on failure.
  - `/api/sim/<rest>` (any method, body + query passed through) → `${simulatorUrl}/<rest>`; status, body and content-type relayed verbatim (404/409/422 bodies untouched); connection failure → `502 {"error":"simulator_unavailable","field":null,"message":"The battle simulator is not reachable."}`.
  - `GET /sprites/<id>.png` → proxied from `${pokeapiUrl origin}/media/sprites/pokemon/<id>.png`, `Cache-Control: max-age=86400`.
  - Static files from `public/` with correct content types; path traversal (`..`) refused 404.
  - Any other `GET` without file extension → `public/index.html`.
- [ ] **Step 1: Failing tests** (start server on port 0 with fake upstream servers via `http.createServer`): `/simulations/sim-3` returns index.html; `/api/sim/v1/simulations/sim-9` relays 404 body exactly; POST body relayed and 422 relayed; simulator down (closed port) → 502 `simulator_unavailable`; `/../server/server.mjs` → 404.
- [ ] **Steps 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Smoke: `./start.sh &` then `curl -s localhost:3000/api/pokedex | node -e "…"` prints 151 Pokémon and 163 moves. Commit `feat: server and start script`.

### Task 6: SPA shell and Team page

**Files:** Create `public/index.html`, `public/style.css`, `public/js/app.js` (router + nav + `api` helpers), `public/js/team-page.js`

**Interfaces:**
- Consumes: Tasks 2–4 modules, `/api/pokedex`, `/api/sim/v1/opponents`, `POST /api/sim/v1/simulations`.
- Produces in `app.js`: `navigate(path)`, `getDex() => Promise<Dex>` (fetched once), `api(path, opts) => Promise<{status, body}>`; route table `{'/': teamPage, '/simulations': simulationsPage, '/simulations/:id': simulationPage, '/simulations/:id/battles/:n': battlePage}`; each page is `(root: HTMLElement, params) => (cleanup?: () => void)`; router calls cleanup before rendering the next page. Links with `data-link` are intercepted. Nav shows exactly Team and Simulations, active one highlighted (Simulations active for its sub-routes).
- [ ] **Step 1:** Team page: searchable list of 151 (sprite, #id, name, type badges) with Add (disabled when 6 or present); team cards in added order showing sprite, types, six base stats, Remove, chosen moves and a move picker of the learnset listing each move's type, power ("—" if null), accuracy, damage class; check-to-select, max 4.
- [ ] **Step 2:** On the same page: Team name input (maxlength 20), opponent `<select>` (8 leaders in badge order: "Brock — Boulder Badge"), Battles number input min 1 max 100 default 20, Start button disabled while `teamProblems` non-empty or battles out of range, problems listed beside it. Every edit `saveTeam`s.
- [ ] **Step 3:** Start → `buildSimulationRequest` → POST; 201 → `navigate('/simulations/'+id)`; otherwise show `body.message` in an alert region; team untouched.
- [ ] **Step 4:** Verify in browser-less way: `curl -s localhost:3000/` serves the shell; reload keeps team (manual check via localStorage noted in commit). Commit `feat: team page`.

### Task 7: Simulations list, simulation page, battle page

**Files:** Create `public/js/simulations-page.js`, `public/js/simulation-page.js`, `public/js/battle-page.js`

**Interfaces:**
- Consumes: `api`, `navigate`, Task 4 text helpers, simulator routes via `/api/sim/v1/...`.
- [ ] **Step 1: List** — `GET /v1/simulations` (newest first as returned): id, created_at, team name, opponent name, status badge, `finished/total`, W/L/D; row links to `/simulations/<id>`. Re-poll every 1000 ms while any is queued/running. Empty → "No simulations yet. Build a team and press Start." 502 → simulator-unreachable message.
- [ ] **Step 2: Simulation page** — header (team name vs leader + badge, status, created/started/finished), progress bar `finished/total`, W/L/D counters, team members listed, Cancel button while queued/running (POST cancel; on any response refetch and render). Battle table: n, result (`winnerText`), turns, survivors, KOs per member (`displayName: count`), link to battle page. Poll every 1000 ms until done/cancelled; cleanup clears the timer. 404 → "The simulator no longer has this simulation." + link to Simulations, polling stops.
- [ ] **Step 3: Battle page** — `GET /v1/simulations/<id>/battles/<n>`: back link to simulation, result + turns, leads with HP bars from `start`, then each turn as a heading "Turn N" with `eventText` lines; track current HP per side from `damage`/`switch` events to show HP bars after each turn. 404 → "This battle isn't available (not finished yet, or no longer held by the simulator)."
- [ ] **Step 4: End-to-end check** with the real simulator: `curl -XPOST localhost:8100/_admin/reset`; create a sim through `/api/sim`, `curl -XPOST localhost:8100/_admin/advance -d '{"seconds":60}'`, confirm list, sim and battle JSON via proxy; open the pages with a headless browser if available (else document manual check). Commit `feat: simulations and battle pages`.
