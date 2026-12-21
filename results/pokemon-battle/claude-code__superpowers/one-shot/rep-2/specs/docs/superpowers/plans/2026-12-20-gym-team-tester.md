# Gym Team Tester Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser app on port 3000 where trainers build a team of up to six Gen-1 Pokémon (up to four moves each), run it through the battle simulator against a Kanto gym leader, watch the simulation progress, read the results and turn-by-turn battle logs, and reopen past simulations.

**Architecture:** A dependency-free Node static file server (`server.mjs`) serves `public/` plus a generated `/config.js`. Everything else happens in the browser: vanilla ES modules call PokéAPI and the simulator directly (both send CORS headers), and a hash router switches between four views. The app stores nothing. The simulator's list is the only record.

**Tech Stack:** Node 22 (no npm packages), vanilla HTML/CSS/JS ES modules, `node --test` for unit tests, and Playwright from `/opt/e2e/node_modules` (browsers in `/opt/e2e/ms-playwright`) for end-to-end tests.

**Spec:** `docs/superpowers/specs/2026-12-20-gym-team-tester-design.md`

## Global Constraints

- `/app/start.sh` starts the app on port 3000 (`PORT` env may override; default 3000).
- Service URLs default to `http://localhost:8000/api/v2` (env `POKEAPI_URL`) and `http://localhost:8100` (env `SIMULATOR_URL`), exposed to the page as `window.APP_CONFIG = {pokeapiUrl, simulatorUrl}` by `/config.js`.
- No internet: no CDNs, remote fonts or remote images. Sprites come from PokéAPI's `sprites.front_default` (served locally).
- No storage of our own: no localStorage/IndexedDB copies of teams or simulations, no database.
- Every member is sent with `level: 50`. Level is not editable.
- Members are sent exactly as PokéAPI gives them: `species` = pokemon `name`; `types` = current `types` in slot order; `stats` = the six current base stats keyed `hp, attack, defense, special-attack, special-defense, speed`. Moves: `{name, type, power, accuracy, damage_class}` from `/move/<name>`.
- Team: 1–6 different species; each member has 1–4 different moves. Team name input `maxlength=20`, default value `My team`.
- Battles input: integer, default 20, min 1, max 100.
- Start is disabled in exactly two cases, with this reason text shown next to it: empty team → `Add a Pokémon to start.`; member without a move → `<Display name> needs at least one move.` (e.g. `Pikachu needs at least one move.`; use the first such member).
- Battle log naming: team Pokémon are written plainly (`Pikachu`); opponent Pokémon get the leader's possessive (`Brock's Onix`).
- History list shows the win rate as a percentage: `Math.round(100 * wins / progress.finished)` + `%`, or `—` when `progress.finished` is 0.
- Unknown simulation id (404): the view shows exactly `Simulation not found`.
- Never assume real-time durations: poll `GET /v1/simulations/<id>` every 1000 ms while `queued`/`running`, and stop on `done`/`cancelled` or when leaving the view.

## Review Focus

1. **A service is down** (PokéAPI or simulator unreachable or returning 5xx): show a visible banner `Can't reach the <PokéAPI|battle simulator>.` with a Retry button that re-runs the current view, never a blank page or an uncaught promise. Pinned in Task 5 (`e2e: builder shows banner when PokéAPI is down`).
2. **Stale polling across navigation:** going from sim A's live view to sim B (or to the builder) must stop A's timer, and a late response for A must not overwrite B. Pinned in Task 6 (`e2e: switching simulations shows only the new one`).
3. **Builder limits:** a 7th Pokémon, a duplicate species, a 5th move, or a duplicate move can't be added. Controls are disabled or hidden. Pinned in Task 5 (`e2e: builder enforces team and move limits`).
4. **Out-of-range battles or a blank/whitespace team name:** battles outside 1–100 or non-integer → shown as a field error before sending (`Battles must be a whole number from 1 to 100.`). A blank team name is sent as `My team`. A simulator 422 is still shown next to its `field` using its `message`. Pinned in Task 2 (`buildSimulationRequest` tests) and Task 5.
5. **Battle not finished yet / mirror match:** opening `#/simulations/<id>/battles/<n>` for an unfinished battle shows `Battle not available yet` (with a link back), and a battle where both sides have the same species still reads unambiguously via the possessive rule. Pinned in Task 2 (`describeEvent` mirror test) and Task 7.

---

## File Structure

```
start.sh                      # exec node server.mjs
server.mjs                    # static server for public/, /config.js, SPA fallback
public/index.html             # shell: nav, #banner, #view; loads /config.js then js/app.js
public/styles.css             # all styling incl. type colour badges
public/js/format.js           # pure: names, event sentences, win rate, start blocker, request building
public/js/pokeapi.js          # PokéAPI fetch + in-memory cache + mapping to simulator shapes
public/js/simulator.js        # simulator client, ApiError
public/js/app.js              # hash router, banner, polling lifecycle
public/js/views/builder.js    # #/  team builder + start
public/js/views/simulation.js # #/simulations/<id> live view + results
public/js/views/history.js    # #/simulations list
public/js/views/battle.js     # #/simulations/<id>/battles/<n> log
tests/server.test.mjs
tests/format.test.mjs
tests/pokeapi.test.mjs
tests/simulator.test.mjs
tests/e2e/helpers.cjs         # starts app on a free port, launches chromium, resets simulator
tests/e2e/*.e2e.cjs           # node:test + playwright (CJS so NODE_PATH resolves /opt/e2e)
package.json                  # "type":"module"; scripts: test, e2e
```

Commands:
- Unit: `node --test tests/*.test.mjs`
- E2E: `NODE_PATH=/opt/e2e/node_modules PLAYWRIGHT_BROWSERS_PATH=/opt/e2e/ms-playwright node --test --test-concurrency=1 --test-timeout=60000 tests/e2e/*.e2e.cjs` (needs PokéAPI and the simulator running. E2E tests call `POST /_admin/reset` before each test and `POST /_admin/advance` to move time forward.)

Git commits use `git -c user.name=sdd -c user.email=<email> commit ...` and end with `Co-Authored-By: Claude Opus 5.5 <<email>>`.

---

### Task 1: Static server, start script, page shell

**Files:** Create `server.mjs`, `start.sh` (executable), `package.json`, `public/index.html`, `public/styles.css` (base only), `public/js/app.js` (stub that renders "Loading…"), `tests/server.test.mjs`.

**Interfaces:**
- Produces: `node server.mjs` listens on `process.env.PORT || 3000`. `GET /config.js` → `window.APP_CONFIG = {"pokeapiUrl":"…","simulatorUrl":"…"};` (no trailing slashes). Static files are served from `public/` with correct content types (`.html .js .css .png .svg .json`). Any path without an extension serves `index.html`. Traversal outside `public/` → 404.
- `index.html` contains `<nav>` with links `#/` ("New simulation") and `#/simulations` ("Past simulations"), `<div id="banner" hidden>`, `<main id="view">`, and loads `/config.js` then `<script type="module" src="/js/app.js">`.

- [ ] **Step 1: Write failing tests** in `tests/server.test.mjs`. Spawn `node server.mjs` with `PORT=3999 SIMULATOR_URL=http://x:1`, wait for the port, then:
  - `GET /` → 200, `content-type` starts `text/html`, body includes `id="view"`
  - `GET /config.js` → body includes `"simulatorUrl":"http://x:1"` and `"pokeapiUrl":"http://localhost:8000/api/v2"`
  - `GET /js/app.js` → 200, `content-type` includes `javascript`
  - `GET /simulations/sim-1` → 200 HTML (fallback)
  - `GET /../server.mjs` and `GET /%2e%2e/server.mjs` → 404
- [ ] **Step 2:** `node --test tests/server.test.mjs` → FAIL (no server).
- [ ] **Step 3:** Implement `server.mjs` with `node:http` + `node:fs/promises`, and `start.sh`: `#!/bin/sh` / `cd "$(dirname "$0")"` / `exec node server.mjs`.
- [ ] **Step 4:** Tests PASS. `./start.sh &` then `curl -s localhost:3000/ | grep 'id="view"'` succeeds; kill it.
- [ ] **Step 5:** Commit `feat: static server and page shell`.

### Task 2: Pure formatting and request logic (`format.js`)

**Files:** Create `public/js/format.js`, `tests/format.test.mjs`.

**Interfaces (all exported, all pure):**
- `displayName(slug: string) → string`: split on `-`, capitalise each word, join with space. `"thunder-shock"→"Thunder Shock"`, `"mega-punch"→"Mega Punch"`. Special-case `nidoran-f→"Nidoran♀"`, `nidoran-m→"Nidoran♂"`, `farfetchd→"Farfetch'd"`, `mr-mime→"Mr. Mime"`.
- `pokemonLabel(side: 'team'|'opponent', species: string, opponentName: string) → string`: team → `displayName(species)`, opponent → `` `${opponentName}'s ${displayName(species)}` ``.
- `describeEvent(event, opponentName) → string | null`, with sentences (L = pokemonLabel for the event's side/species):
  - `move` → `L used <displayName(move)>.`
  - `miss` → `L's attack missed.` (side/species = the attacker)
  - `nothing` → `But nothing happened.`
  - `no_effect` → `It doesn't affect L.` (side/species = the target)
  - `crit` → `A critical hit!`
  - `effectiveness` → multiplier > 1: `It's super effective! (×<m>)`; < 1: `It's not very effective… (×<m>)`
  - `damage` → `L lost <amount> HP (<hp>/<max_hp>).`
  - `faint` → `L fainted!`
  - `switch` → `L comes in (<hp>/<max_hp> HP).`
  - `end` → winner `team`: `You won the battle!`; `opponent`: `<opponentName> won the battle.`; `draw`: `The battle ended in a draw.`
  - unknown type → `null` (the caller skips it)
- `winRate(sim) → string`: per Global Constraints (`"75%"`, `"—"`).
- `startBlocker(members: {species, moves: any[]}[]) → string | null`: the two messages from Global Constraints, else `null`.
- `buildSimulationRequest({teamName, members, opponent, battles}) → {ok: true, body} | {ok: false, field, message}`: trims teamName, using `My team` when blank. `battles` is a string or number and must be an integer 1–100, else `{ok:false, field:'battles', message:'Battles must be a whole number from 1 to 100.'}`. The body is `{team:{name, members: members.map(m => ({...m, level: 50}))}, opponent, battles: Number}`.

- [ ] **Step 1: Write failing tests** covering:
  - each `describeEvent` sentence above with exact strings, e.g. `describeEvent({type:'damage',side:'opponent',species:'onix',amount:38,hp:42,max_hp:120},'Brock') === "Brock's Onix lost 38 HP (42/120)."` and `describeEvent({type:'move',side:'team',species:'pikachu',move:'thunder-shock'},'Brock') === 'Pikachu used Thunder Shock.'`
  - mirror match: the team and opponent `faint` for `pikachu` give `"Pikachu fainted!"` and `"Misty's Pikachu fainted!"`
  - `winRate({results:{wins:3},progress:{finished:4}})==='75%'`, `winRate({results:{wins:1},progress:{finished:3}})==='33%'`, finished 0 → `'—'`
  - `startBlocker([])==='Add a Pokémon to start.'`, `startBlocker([{species:'pikachu',moves:[]}])==='Pikachu needs at least one move.'`, all with moves → `null`
  - `buildSimulationRequest`: blank name → `'My team'`; `'  Ash  '` → `'Ash'`; battles `'0'`, `'101'`, `'2.5'`, `''` → error on `battles`; `'20'` → `20`; every member has `level: 50`
  - `displayName` special cases
- [ ] **Step 2:** `node --test tests/format.test.mjs` → FAIL.
- [ ] **Step 3:** Implement `format.js`.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: formatting and request helpers`.

### Task 3: PokéAPI data layer (`pokeapi.js`)

**Files:** Create `public/js/pokeapi.js`, `tests/pokeapi.test.mjs`.

**Interfaces:**
- `toPokemon(json) → {id, species, types: string[], stats: {hp, attack, defense, 'special-attack', 'special-defense', speed}, sprite: string|null, moveNames: string[]}`. Types are sorted by `slot`. `moveNames` are sorted alphabetically.
- `toMove(json) → {name, type, power, accuracy, damage_class}` (`power`/`accuracy` keep `null`).
- `createPokeApi(baseUrl, fetchFn = fetch) → { listPokemon(): Promise<{id, name}[]>, getPokemon(name): Promise<Pokemon>, getMove(name): Promise<Move> }`. `listPokemon` fetches `pokemon?limit=151` and parses `id` from each URL. Every call is memoised in a Map by URL (the promise is cached; on rejection, remove it so Retry works). A non-OK response or a network failure rejects with `ServiceError('pokeapi', message)`.
- `class ServiceError extends Error { service: 'pokeapi'|'simulator' }`, exported here and reused by `simulator.js`.

- [ ] **Step 1: Write failing tests** with a fake `fetchFn` and fixtures trimmed from real responses (`curl localhost:8000/api/v2/pokemon/35`: Clefairy → `types` `['fairy']`, the six stats; `move/45`: growl → `power:null, damage_class:'status'`). Also test that two `getMove('growl')` calls give one fetch, that a rejected fetch → `ServiceError` with `service==='pokeapi'`, and that after a rejection the next call fetches again.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: PokéAPI client`.

### Task 4: Simulator client (`simulator.js`)

**Files:** Create `public/js/simulator.js`, `tests/simulator.test.mjs`.

**Interfaces:**
- `class ApiError extends Error { status: number, code: string, field: string|null }`, built from the simulator's error body (`message` → Error message).
- `createSimulator(baseUrl, fetchFn = fetch) → { opponents(), list(), get(id), create(body), cancel(id), battle(id, n) }`. These return the parsed JSON: `opponents()` → array (sorted by `order`), `list()` → array, others → the object. Non-2xx → `ApiError`. Network failure or 5xx → `ServiceError('simulator', …)`. `id` is passed through `encodeURIComponent`.

- [ ] **Step 1: Write failing tests** with a fake fetch: `create` sends `POST /v1/simulations` with a JSON body and `content-type: application/json`; a 422 `{error:'invalid_battles',field:'battles',message:'invalid battles.'}` → `ApiError` with `status 422, field 'battles'`; a 404 on `get('sim-9')` → `ApiError` with `status 404`; a thrown TypeError → `ServiceError` with `service 'simulator'`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: simulator client`.

### Task 5: Router, banner, and team builder view

**Files:** Replace the stub `public/js/app.js`. Create `public/js/views/builder.js`, extend `public/styles.css`, create `tests/e2e/helpers.cjs` and `tests/e2e/builder.e2e.cjs`.

**Interfaces:**
- View modules export `render(root: HTMLElement, params, ctx) → cleanup?: () => void`. `ctx = { pokeapi, simulator, navigate(hash), showError(err), setInterval(fn, ms) }`. `ctx.setInterval` is cleared automatically when the route changes, so views don't manage their own timers. `app.js` calls the previous view's cleanup and clears its timers on `hashchange`. It also ignores the async results of a stale render: each render gets a `ctx.alive()` that returns false once the user has navigated away, and views check it after every await.
- Routes: `#/` and `''` → builder; `#/simulations` → history; `#/simulations/:id` → simulation; `#/simulations/:id/battles/:n` → battle; anything else → builder.
- `showError(err)`: `ServiceError` → banner text `Can't reach the PokéAPI.` / `Can't reach the battle simulator.` plus a `Retry` button that hides the banner and re-renders the current route. Other errors → banner with `err.message`.
- Builder state lives in a module-level variable, so it survives a visit to another view and back within the session (memory only, not storage).
- Builder UI (selectors are stable names for the tests):
  - `input[name=teamName]` (value `My team`, maxlength 20), `select[name=opponent]` (options `"<order> <name> — <badge>"`, value = id, first = brock), `input[name=battles]` (type number, value 20, min 1, max 100).
  - Pokémon picker: `input[name=pokemonSearch]` with a filtered list of the 151 (`#NNN Name`) as `button.add-pokemon`. It's hidden or disabled at 6 members, and species already on the team are excluded.
  - Each member card `.member[data-species]`: sprite, `#NNN`, display name, type badges `.type.type-<name>`, a six-stat row (`HP Atk Def SpA SpD Spe`), `Lv 50`, a `remove` button, the chosen moves (`.move` with name, type badge, power or `—`, accuracy or `—`, damage class), each with a remove control, and an add-move `select[name=addMove]` listing the learnable moves not yet chosen. That select shows type and power in each option label, loads move details lazily on first focus or click via `getMove` (a list of `Promise.all` calls), and is disabled at 4 moves.
  - `button[name=start]`, disabled when `startBlocker(members)` is non-null, with `.start-reason` showing that text. On click: run `buildSimulationRequest`. On `{ok:false}`, show the message in `.field-error[data-field=battles]`. On success, `simulator.create(body)` → `navigate('#/simulations/' + sim.id)`. For an `ApiError` 422, show `err.message` in `.field-error[data-field="<field>"]`, using the general `.field-error[data-field=form]` slot when no exact slot exists.

- [ ] **Step 1: Write `tests/e2e/helpers.cjs`:** `startApp()` spawns `node server.mjs` on a free port and resolves `{url, stop}`. `launch()` uses `require('playwright').chromium.launch()`. `resetSimulator()` calls `POST http://localhost:8100/_admin/reset`. `advance(seconds)` calls `POST /_admin/advance`.
- [ ] **Step 2: Write failing e2e tests** in `builder.e2e.cjs`:
  - `builder shows types and stats`: add Pikachu. The card shows `ELECTRIC`/`electric` badge text and `Spe 90`. Add the move Thunder Shock; it shows `40`.
  - `start disabled reasons`: with an empty team, Start is disabled and `.start-reason` reads `Add a Pokémon to start.`. Add Pikachu with no move → `Pikachu needs at least one move.`. Add a move → enabled.
  - `builder enforces team and move limits`: after adding 6 Pokémon, the add buttons are gone or disabled. Pikachu isn't offered twice. After 4 moves, `select[name=addMove]` is disabled.
  - `start creates a simulation`: Pikachu + Thunder Shock, opponent Misty, battles 5 → URL becomes `#/simulations/sim-1`. `GET localhost:8100/v1/simulations/sim-1` has `team.members[0]` equal to `{species:'pikachu', level:50, types:['electric'], stats:{hp:35,attack:55,defense:40,'special-attack':50,'special-defense':50,speed:90}, moves:[{name:'thunder-shock',type:'electric',power:40,accuracy:100,damage_class:'special'}]}`, `opponent.id==='misty'`, and `battles===5`.
  - `battles out of range`: battles `0` → `.field-error[data-field=battles]` shows `Battles must be a whole number from 1 to 100.` and no simulation is created.
  - `builder shows banner when PokéAPI is down`: start the app with `POKEAPI_URL=http://localhost:1/api/v2` → `#banner` is visible with `Can't reach the PokéAPI.` and a Retry button.
- [ ] **Step 3:** Run the e2e command → FAIL.
- [ ] **Step 4:** Implement `app.js`, `builder.js`, and the styles (type colours for all 18 types, readable cards).
- [ ] **Step 5:** e2e and unit tests PASS.
- [ ] **Step 6:** Commit `feat: team builder`.

### Task 6: Simulation live view and history

**Files:** Create `public/js/views/simulation.js`, `public/js/views/history.js`, `tests/e2e/simulation.e2e.cjs`.

**Interfaces:**
- Consumes `ctx`, `simulator.get/list/cancel`, `winRate`, `displayName`.
- Simulation view `#/simulations/:id`:
  - Header: `<id> · <team name> vs <opponent name> (<badge>)`, `.status` = status text (`Queued`, `Running`, `Done`, `Cancelled`), `.progress` = `<finished>/<total> battles` plus a `<progress>` element, `.totals` with `Wins N`, `Losses N`, `Draws N`, and the team's members (names).
  - `button[name=cancel]` is shown only while queued or running. It calls `cancel(id)`; on `ApiError` 409 it just re-fetches.
  - Results table `table.battles`: one row per finished battle with `n`, winner (`Win`, `Loss`, `Draw`), turns, survivors, and KOs as `Name N, Name N` for team members with N > 0 (`—` if none). Each row links to `#/simulations/<id>/battles/<n>`.
  - Polls every 1000 ms via `ctx.setInterval` while queued or running and re-renders in place. It stops once done or cancelled.
  - 404 → the view is exactly the text `Simulation not found` (plus a link to the past simulations), with no banner.
- History view `#/simulations`: `table.simulations` rows, newest first (simulator order). Columns: id, created_at (local time), team name, opponent name, status, progress `finished/total`, and win rate `winRate(sim)`. Each row links to its live view. Refreshes every 2000 ms while any row is queued or running. When empty: `No simulations yet.` plus a link to `#/`.

- [ ] **Step 1: Write failing e2e tests** (seed simulations by POSTing to the simulator directly with a member built from the fixture in Task 5):
  - `live view shows progress then results`: create a 4-battle sim, open its view, and see `Queued` or `Running`. Call `advance(60)`. Within 3 s, `.status` is `Done`, `.progress` is `4/4 battles`, and `table.battles` has 4 rows. The totals equal the simulator's `results`.
  - `cancel`: create a 50-battle sim, open it, click Cancel → `Cancelled`, and the Cancel button is gone.
  - `unknown id`: `#/simulations/sim-999` → `#view` text contains exactly `Simulation not found`.
  - `switching simulations shows only the new one`: create sim-1 (finished) and sim-2 (queued). Open sim-2, then navigate to sim-1. After 2.5 s the header still shows `sim-1`.
  - `history`: with sim-1 done (advance), the row shows the win rate equal to `Math.round(100*wins/finished)+'%'` computed from the API. A queued sim shows `—`. Clicking a row opens its live view.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS (all suites).
- [ ] **Step 5:** Commit `feat: simulation live view and history`.

### Task 7: Battle log view

**Files:** Create `public/js/views/battle.js`, `tests/e2e/battle.e2e.cjs`.

**Interfaces:**
- Consumes `simulator.get(id)` (for the opponent name, team name, and battle count) and `simulator.battle(id, n)`, plus `describeEvent` and `pokemonLabel`.
- View `#/simulations/:id/battles/:n`:
  - A back link to `#/simulations/<id>`, plus previous/next battle links when they exist and are finished.
  - Heading `Battle <n> of <total> — <Win|Loss|Draw> in <turns> turns`.
  - Leads line: `<pokemonLabel(team lead)> (hp/max_hp) vs <pokemonLabel(opponent lead)> (hp/max_hp)`.
  - `ol.turns > li.turn`, each with a `Turn <k>` heading and its sentences as `<p>`s, skipping `null`s.
  - When the simulation is 404 → `Simulation not found`. When the battle is 404 but the simulation exists → `Battle not available yet` and the back link.

- [ ] **Step 1: Write failing e2e tests:**
  - `log reads turn by turn`: create a 1-battle sim vs Brock, advance, and open battle 1. The number of `li.turn` elements equals the API's `turns`. The first turn's text contains `used`. Some text matches `/Brock's \w+/`. No text contains `your `. The last turn contains one of the three `end` sentences.
  - `unfinished battle`: a 50-battle queued sim, battle 3 → `Battle not available yet`.
  - `unknown sim battle`: `#/simulations/sim-999/battles/1` → `Simulation not found`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS (all suites).
- [ ] **Step 5:** Commit `feat: battle log view`.

### Task 8: Final check

- [ ] **Step 1:** Restart cleanly: `./start.sh` from a fresh shell, then open `http://localhost:3000/` in Playwright. Build a 3-Pokémon team, run 20 battles vs Brock with `advance(60)`, open a battle log, and take screenshots of each view to check by eye (layout, type badges, no console errors: assert `page.on('console')` sees no `error`s).
- [ ] **Step 2:** Run the unit and e2e suites; all PASS.
- [ ] **Step 3:** Commit any fixes: `chore: polish`.
