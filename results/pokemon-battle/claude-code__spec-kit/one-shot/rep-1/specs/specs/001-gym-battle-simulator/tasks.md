# Tasks: Gym Battle Team Tester

**Input**: Design documents from `/specs/001-gym-battle-simulator/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Unit tests for pure modules (node --test) and one integration test are included (plan.md → Testing).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [x] T001 Create `package.json` (type module, scripts start/test/test:integration) and `start.sh` (exec node server/index.js, PORT default 3000) in /app
- [x] T002 [P] Create `server/config.js` reading PORT, POKEAPI_URL, SIMULATOR_URL with defaults
- [x] T003 [P] Create `public/index.html` shell, `public/styles.css` base layout and nav (Team builder / Simulations)

## Phase 2: Foundational

- [x] T004 Implement static file serving + JSON helpers + `/api/health` in `server/index.js`
- [x] T005 Implement `/api/sim/v1/*` pass-through and `/sprites/*` proxy with 502 `simulator_unreachable` in `server/proxy.js` (contracts/app-api.md)
- [x] T006 Implement catalog builder in `server/catalog.js`: 151 Pokémon, species English names, red-blue moves sorted by English name, move details; cached, failures not cached; 503 `catalog_unavailable` (data-model.md CatalogPokemon.moves, CatalogPokemon.types, CatalogMove.power, CatalogMove.accuracy; research R2–R4)
- [x] T007 [P] Unit tests for catalog transform functions in `tests/unit/catalog.test.js`
- [x] T008 [P] Implement hash router and view mounting in `public/js/app.js`, fetch wrappers in `public/js/api.js` (error objects carry `error/field/message`)
- [x] T009 [P] Formatting helpers (names, type badges, stat labels, "—" for null) in `public/js/lib/format.js`

## Phase 3: User Story 1 — Compose a team (P1) 🎯 MVP

**Goal**: build team of 1–6 unique Pokémon with 1–4 unique red-blue moves each. **Independent test**: spec US1 scenarios.

- [x] T010 [US1] Team model in `public/js/lib/team.js`: add/remove/move member, add/remove move, limits (data-model.md TeamDraft.members: ≤6, unique species; moves ≤4 unique, in pool), `validateTeam` (TeamDraft.name 1–20, TeamDraft.battles int 1–100, ≥1 member, each ≥1 move), `buildPayload` (Member.level = 50)
- [x] T011 [P] [US1] Unit tests for team.js in `tests/unit/team.test.js`
- [x] T012 [US1] Builder view in `public/js/views/builder.js`: search by name/number, Pokémon cards (sprite, #, types, stats), team list with reorder/remove, move picker (type/power/accuracy/category), level 50 display
- [x] T013 [US1] Draft persistence in localStorage `gym-tester.draft` (data-model.md TeamDraft) in `public/js/lib/team.js` + builder

## Phase 4: User Story 2 — Run and follow a simulation (P1)

- [x] T014 [US2] Gym leader picker (badge order, badge, team) + team name + "Battles" field (default 20, 1–100) + Start in `public/js/views/builder.js` (TeamDraft.opponent, TeamDraft.battles)
- [x] T015 [US2] Start: POST simulation, map 422 `field` (e.g. `team.members[2].moves`) to inline errors, 502 message; navigate to `#/simulations/{id}`
- [x] T016 [US2] Simulation view in `public/js/views/simulation.js`: status, "N of M battles finished", W/L/D, 1 s polling while queued/running, stop on done/cancelled/leave, Cancel button (409 handled)
- [x] T017 [P] [US2] Unit tests for field-path mapping in `tests/unit/team.test.js`

## Phase 5: User Story 3 — Results and turn-by-turn (P1)

- [x] T018 [P] [US3] `public/js/lib/results.js` (win rate, KO totals) + `public/js/lib/events.js` (event → line per contracts/ui.md) with tests `tests/unit/events.test.js`, `tests/unit/results.test.js`
- [x] T019 [US3] Results section in simulation view: totals, win rate, KO totals per member, battle table (winner, turns, survivors, KOs) with links; works while running
- [x] T020 [US3] Battle viewer `public/js/views/battle.js`: leads with HP, one turn at a time, "Turn t of T", Previous/Next disabled at bounds, route `/turns/{t}`, 404 handling

## Phase 6: User Story 4 — History (P2)

- [x] T021 [US4] History view `public/js/views/history.js`: heading "All simulations from the simulator, newest first.", rows (id, team, leader, date, status, W/L/D, progress), empty state
- [x] T022 [US4] "Use this team" on simulation view → load team into draft (moves mapped back), go to builder; not-found view for unknown ids

## Phase 7: Polish

- [x] T023 Integration test `tests/integration/app.test.js`: catalog 151, red-blue pool sorted, POST via proxy, follow to done using `/_admin/advance`, fetch battle
- [x] T024 Loading/error states (catalog retry, simulator unreachable), responsive CSS, accessibility labels
- [ ] T025 Run quickstart.md validation end-to-end in a browser — NOT DONE: no browser is available in this environment; covered by code review + integration test instead

## Dependencies

Setup → Foundational → US1 → US2 → US3 → US4 → Polish. US3's pure libs (T018) can be built in parallel with US1/US2.

## Parallel examples

- Phase 2: T007, T008, T009 together after T006/T004 skeleton.
- US1: T011 alongside T012.

## Implementation strategy

MVP = Phases 1–3 (team builder). Then US2+US3 deliver the core test loop; US4 adds history.
