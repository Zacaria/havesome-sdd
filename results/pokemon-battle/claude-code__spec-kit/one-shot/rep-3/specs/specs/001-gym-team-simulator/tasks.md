---
description: "Task list for Gym Team Simulator"
---

# Tasks: Gym Team Simulator

**Input**: Design documents from `/specs/001-gym-team-simulator/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Unit tests for shared pure logic and HTTP integration tests (plan: testability gate).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [x] T001 Create `package.json` (type module, scripts `start`, `test`) and directories `server/`, `public/shared/`, `tests/unit/`, `tests/integration/`
- [x] T002 Create `/app/start.sh` starting `node server/index.mjs` on `PORT` (default 3000), executable

## Phase 2: Foundational

- [x] T003 Implement HTTP server in `server/index.mjs`: static files from `public/`, JSON helpers, error format `{error, field, message}`, `/healthz` (contracts/app-api.md)
- [x] T004 Implement catalogue builder in `server/catalog.mjs`: 151 species with English displayName, current types, base stats, Red/Blue moves (any learn method), move details; in-memory cache, concurrency limit, retry on failure (research R3; data-model.md Species.*, Move.*)
- [x] T005 [P] Implement simulator relay in `server/simulator.mjs` with 502 `upstream_unavailable` (research R7)
- [x] T006 [P] Implement display helpers in `public/shared/format.js` (names, type labels/colors, stat labels, "—" for null power/accuracy)
- [x] T007 Wire `/api/catalog`, `/api/opponents`, `/sprites/:id.png` in `server/index.mjs`
- [x] T008 SPA shell in `public/index.html`, `public/styles.css`, hash router + header nav in `public/app.js` (contracts/ui-routes.md)

## Phase 3: User Story 1 — Compose a team (P1) 🎯 MVP

**Independent Test**: build 6 Pokémon × 4 moves; types, stats, move type/power visible; limits enforced.

- [x] T009 [P] [US1] Team validation + payload builder in `public/shared/team.js` (data-model.md Team.name 1–20, Team.members 1–6 unique species, moves 1–4 distinct & learnable, battles 1–100; Submitted member level 50)
- [x] T010 [P] [US1] Unit tests for `team.js` and `format.js` in `tests/unit/team.test.mjs`, `tests/unit/format.test.mjs`
- [x] T011 [US1] localStorage team store in `public/team-store.js` (key `gts.team.v1`), survives reload (FR-014)
- [x] T012 [US1] Team builder screen in `public/app.js`: name input, member cards (sprite, name, #, types, six base stats, moves with type/power/accuracy/class), reorder up/down, remove
- [x] T013 [US1] Pokémon picker (search by name/number, 151, disables already-picked, max 6) and move picker (learnable moves with type/power/accuracy/class, max 4, no duplicates) in `public/app.js`

## Phase 4: User Story 2 — Run and follow a simulation (P1)

**Independent Test**: start vs Brock; status queued→running→done; progress + rows update live; Cancel works.

- [x] T014 [US2] `POST /api/simulations` in `server/index.mjs`: validate via `public/shared/team.js`, expand members from catalogue (level 50), relay; relay `GET /api/simulations[/:id]`, `POST /api/simulations/:id/cancel`
- [x] T015 [US2] Opponent selector (leaders in badge order with badge and team) and battles input (default 20) + Start button with inline errors mapped from `field` in `public/app.js`
- [x] T016 [US2] Simulation screen in `public/app.js`: status, progress bar, W/L/D, Cancel only when queued/running, 1 s polling stopped on done/cancelled or leaving the screen; battle rows appear as they finish
- [x] T017 [P] [US2] Integration test `tests/integration/api.test.mjs`: catalog shape, invalid team 422, create + poll + cancel flow

## Phase 5: User Story 3 — Results and turn-by-turn replay (P1)

**Independent Test**: open finished simulation, totals match rows, battle 1 readable turn by turn.

- [x] T018 [P] [US3] Event → sentence renderer in `public/shared/events.js` for all event types (move, miss, nothing, no_effect, crit, effectiveness, damage, faint, switch, end)
- [x] T019 [P] [US3] Unit tests in `tests/unit/events.test.mjs` covering every event type
- [x] T020 [US3] Results table in simulation screen (n, winner, turns, survivors, KOs per member) in `public/app.js`
- [x] T021 [US3] Battle replay screen in `public/app.js` + `server/index.mjs` relay of `/api/simulations/:id/battles/:n`: leads, HP bars, turns, prev/next

## Phase 6: User Story 4 — Past simulations (P2)

- [x] T022 [US4] History screen `#/simulations` in `public/app.js`: newest first, team name, leader, date, status, wins/battles; auto-refresh while any active
- [x] T023 [US4] "Simulation not found" handling for unknown/forgotten ids in simulation and battle screens

## Phase 7: Polish

- [x] T024 Loading/retry states when catalogue or simulator unavailable (FR-016)
- [x] T025 Verify no external resource is referenced (FR-015)
- [x] T026 Run quickstart.md validation end to end

## Dependencies & Execution Order

Setup → Foundational → US1 → US2 → US3 → US4 → Polish. US3 depends on US2's simulation screen; US4 depends on the simulation relay (T014).

## Parallel Example

T005, T006 in parallel; T009/T010 in parallel; T018/T019 in parallel with T016.

## Implementation Strategy

MVP = Phases 1–4 (compose + run). Then results/replay, then history, then polish.
