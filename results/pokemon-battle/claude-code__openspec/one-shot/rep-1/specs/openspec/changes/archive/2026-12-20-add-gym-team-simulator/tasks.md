# Tasks

## 1. Server and shell

- [x] 1.1 Create `server.mjs` (static files from `public/`, SPA fallback for extension-less routes, `/sim/*` and `/media/*` proxies with 502 on unreachable upstream) and `start.sh` (executable, `PORT=3000`); verify `curl localhost:3000/simulations/sim-1` returns index.html and `curl localhost:3000/sim/v1/opponents` returns the eight leaders
- [x] 1.2 Add the catalog API (`/api/pokemon`, `/api/pokemon/<slug>`, `/api/names`) with in-memory cache, limited-concurrency fetching and background warm-up; verify with `test/server.test.mjs` (151 entries, Mr. Mime display name, Pikachu stats/types, Red/Blue moves sorted by English name, Clefairy is Fairy)
- [x] 1.3 Create `public/index.html`, `styles.css` (type chip colours, 390px-safe layout) and `js/app.js` router with `Team`/`Simulations` navigation on every page (G1, G5); verify each route renders its page and nav in a browser-like fetch
- [x] 1.4 Implement `lib/format.js` (G3 `#025`, G6 half-up percentage, type chip label/colour, category label, power `—`); verify with `test/format.test.mjs`

## 2. Team builder

- [x] 2.1 Implement `lib/team.js`: search matching (B1), add with duplicate/full checks (B2), reorder/remove, start-button reason (B8), payload builder (B9), localStorage (de)serialisation (B3); verify with `test/team.test.mjs`
- [x] 2.2 Build `builder.js` page: search field, member cards with artwork/types/stats/Total and Remove/↑/↓ (B4), move picker and chosen moves (B5), team name (B3), opponent picker with leader team (B6), battles field (B7), Start button and error message under it (B8, B9); verify manually against the running services that a team starts and opens `/simulations/<id>`, and a refused body shows the simulator's message

## 3. Simulation page and history

- [x] 3.1 Implement `lib/results.js`: status label (S1), score/win rate (S4), verdict (S4), MVP (S6), battle-entry labels (S5); verify with `test/results.test.mjs`
- [x] 3.2 Build `simulation.js` page: header, status, progress bar, 1 s polling while active, Cancel (S3), score, verdict, MVP, battle list with links, `Simulation not found` (S7), unreachable message; verify against the simulator with `SIMULATOR_SPEED` / `/_admin/advance` that status goes Queued → Running x/y → Done and Cancel works
- [x] 3.3 Build `history.js` page (L1): newest-first list with team, leader, status, win rate, link; empty state; polling while any entry is active; verify against the simulator with two simulations

## 4. Battle replay

- [x] 4.1 Implement `lib/replay-log.js`: per-turn state reduction and R3 event wording, R4 result text; verify with `test/replay.test.mjs` including a real battle fetched from the simulator
- [x] 4.2 Build `replay.js` page: field with artwork, name, HP bar, `HP x/y` (R1), `Turn t of n` heading and Previous/Next turn buttons (R2), event lines (R3), result on last turn (R4), back link, `Battle not found` (R5); verify by opening a finished battle and stepping to the last turn

## 5. Integration check

- [x] 5.1 Run `node --test` (all pass) and an end-to-end smoke run: `/app/start.sh`, build a team via the API payload, start, advance the simulator clock, check simulation, history and replay pages load; check no page requests non-local resources

## Workflow follow-up

- Archive the change with the openspec-archive-change workflow once implementation is verified.
