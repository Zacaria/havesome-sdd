# Tasks

## 1. Server and scaffolding

- [x] 1.1 Create `package.json` (type module, `test` script), `start.sh` (executable, `exec node server/index.mjs`) and `.gitignore`; verify `./start.sh` serves `public/index.html` on port 3000 for `/`, `/simulations` and `/simulations/sim-1/battles/2`
- [x] 1.2 Implement the `/api/sim/v1/*` proxy (method, body and status are passed through; `/_admin` is not reachable) and the `/media/*` proxy; verify with curl that `GET /api/sim/v1/opponents` returns the eight leaders and that an artwork PNG loads
- [x] 1.3 Implement `/api/catalog` (151 Pokémon with English names, types, stats, artwork, red-blue learnset; 163 moves with English name, type, power, accuracy and damage class; cached, with a retry after a failure, and warmed at startup); verify with a unit test of the transform and with curl (Mr. Mime's English name, Clefairy is Fairy, Pikachu's stats)

## 2. Team builder

- [x] 2.1 Implement `public/js/team.mjs` (add or remove members with the six-member and no-duplicate rules, add or remove moves with the four-move and no-duplicate rules within the learnset, name truncation to 20 characters, the readiness check with messages, the simulator payload at level 50, load and save in localStorage that drops unknown entries); verify with `node --test` unit tests
- [x] 2.2 Build the builder UI: a searchable Pokémon picker, member cards (Lv. 50, types, six stats, moves with type, power or "—", and category), a move picker per member, and the Team name field; verify in the browser and with an e2e test that a team survives a reload
- [x] 2.3 Show a loading state and an error message when the catalog cannot be loaded; verify by pointing `POKEAPI_URL` to a dead port

## 3. Launching and following a simulation

- [x] 3.1 Implement `public/js/format.mjs` (win rate as a whole percentage, status labels, messages for simulator error codes); verify with unit tests
- [x] 3.2 Build the launch panel: the leader select in badge order with Brock as default, the leader's team as "Name Lv. N", battles 1–100 with default 20 and validation, and a Start button that POSTs and navigates to `/simulations/<id>`, with messages for 422 errors and an unreachable simulator; verify with an e2e test
- [x] 3.3 Build the simulation page: team, leader, status, progress bar, W/L/D, win rate and battle rows linking to replays; poll every 1 s and stop on done or cancelled and when leaving the page; a not-found state; verify with an e2e test (the simulator clock is advanced and the page updates without a reload, then polling stops)
- [x] 3.4 Add the Cancel button for queued and running simulations, handling 409 by re-fetching; verify with an e2e test that the battles already finished are kept and the button disappears

## 4. History

- [x] 4.1 Build the `/simulations` page with a nav link on every page: rows with team name, leader, status, win rate once at least one battle has finished, and a link; an empty state and a "simulator unavailable" state; polling while any entry is active; verify with an e2e test

## 5. Battle replay

- [x] 5.1 Implement `public/js/replay.mjs` (per-turn field state from start plus damage, faint and switch; event sentences for every event type); verify with unit tests on a real battle log captured from the simulator
- [x] 5.2 Build the replay page: header with the outcome and turns, a back link, the field with artwork, names and HP bars, "Turn X of N" with Previous turn and Next turn (disabled at the bounds), the turn's ordered log, and a "not available" state; verify with an e2e test

## 6. Integration

- [x] 6.1 Add `scripts/test-e2e.sh` (runs Playwright from `/opt/e2e` against a running app) and a short README with how to run the app and the tests; verify the full suite passes: `npm test` and the e2e script

## Workflow follow-up

- Archive the change once all tasks are done and verified.
