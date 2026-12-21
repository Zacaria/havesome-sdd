# Tasks

## 1. Server and start-up

- [x] 1.1 Create `server/server.mjs` (static files from `public/`, SPA fallback, `/sim/*` and `/pokeapi/media/*` proxies) and `start.sh` (executable, `exec node server/server.mjs`, port 3000); verify `curl localhost:3000/` returns index.html, `curl localhost:3000/simulations/sim-1` returns index.html and `curl localhost:3000/sim/v1/opponents` returns the eight leaders
- [x] 1.2 Implement the catalog builder and `/api/catalog` (151 Pokémon with English names, types, stats, proxied sprite, red-blue move list; move map with English names), cached and retried on failure; verify with `node --test` tests in `tests/` (Pikachu stats, Clefairy Fairy, Nidoran♀ name, Thunder Shock data, Growl null power, 151 entries)

## 2. Team builder

- [x] 2.1 Build the app shell (`public/index.html`, router, navigation Team/History, CSS base, responsive) and verify each route renders after a reload
- [x] 2.2 Implement the team store (localStorage, default "My team", validation on load, add/remove/reorder, 6 max, no duplicates, 4 moves max, no duplicate moves, 20-char name) with unit tests via `node --test` for the pure logic
- [x] 2.3 Implement the Pokémon picker (search, number, sprite, types, "on team"/"team full" states) and the member cards (Lv. 50, types, six stats, moves with type/category/power/accuracy, "—" for null, move chooser sorted by English name, "needs at least one move"); verify in the browser against the team-builder scenarios
- [x] 2.4 Show the PokéAPI-unavailable message with Retry, keeping the stored team; verify by pointing `POKEAPI_URL` at a dead port

## 3. Launching a simulation

- [x] 3.1 Implement the Opponent picker (badge order, Brock by default), the leader team preview ("Geodude Lv. 52"), the "Battles" field (default 20, 1–100) and the readiness messages; verify against the simulation-launch scenarios
- [x] 3.2 Implement payload building and "Run simulation" (POST, navigate to the new page, 422 and unreachable messages); unit-test the payload builder and the error mapping with `node --test`, and verify the simulator accepts a real payload

## 4. Simulation page

- [x] 4.1 Implement the simulation page: header (team, leader, badge, battles, created time), status text, progress bar, score (wins of finished, win rate, losses, draws), battle rows with replay links, not-found state; verify with a running simulation that all of it updates within 2 s without reload, including after `POST /_admin/advance`
- [x] 4.2 Implement Cancel (shown only while queued/running, re-fetch after the response, 409 handled) and the unreachable warning during polling; verify by cancelling a running simulation and checking the kept rows

## 5. Replay

- [x] 5.1 Implement the replay state fold and event-to-text formatter as pure modules, with `node --test` tests on a real battle log from the simulator (HP after damage, switch, faint, end line, effectiveness lines)
- [x] 5.2 Implement the replay page (position "Start"/"Turn k of N", Previous/Next with disabled bounds, field with sprites, names, side labels, HP text and bars, cumulative log grouped by turn with the current turn highlighted, previous/next battle and back links, unavailable state); verify in the browser

## 6. History

- [x] 6.1 Implement the history page (newest first, team name, leader, status, win rate when ≥1 battle, link, empty state, auto-refresh while any row is active); verify after `POST /_admin/reset` and with active simulations

## 7. Integration checks

- [x] 7.1 Run the full flow end to end in a headless browser if one is available (otherwise via HTTP checks): build a team, run against Brock, watch it finish, open a replay, step through it, open the history; check that there is no horizontal scroll at 390 px on every page
- [x] 7.2 Run `openspec validate team-battle-tester --strict` and all `node --test` tests, and confirm they pass

## Workflow follow-up

- Archive the change with the archive workflow once implementation is verified.
