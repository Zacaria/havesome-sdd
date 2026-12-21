# Tasks: Gym Battle Team Tester

**Input**: Design documents from `/specs/001-gym-battle-simulator/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Lightweight unit tests for pure logic and one Playwright end-to-end journey (quickstart validation); not full TDD.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Create `package.json` (`"type":"module"`, scripts `start`, `test`, `test:e2e`) and `.gitignore` in /app
- [X] T002 Create executable `start.sh` that runs `node server/index.js` with `PORT` default 3000 in /app/start.sh
- [X] T003 [P] Create `server/config.js` reading `PORT`, `POKEAPI_URL`, `SIMULATOR_URL` with defaults (plan.md Constraints)

## Phase 2: Foundational

- [X] T004 Implement JSON/response helpers and upstream error mapping (`502 *_unavailable`) in server/http.js
- [X] T005 Implement HTTP server with static serving of `public/`, `/sprites/*` proxy and `/api` router skeleton incl. `/api/health` in server/index.js
- [X] T006 [P] Implement simulator client (opponents, list/get/create/cancel simulation, get battle; passes status + error body through) in server/simulator.js
- [X] T007 Implement catalog loader caching 151 Pokémon and all moves, with display names, per data-model.md PokemonSummary.* and Move.* fields, retry on failure, in server/catalog.js
- [X] T008 [P] Create SPA shell (header nav "Build team" / "History", `#app` root) in public/index.html and base styles + 18 type colours in public/styles.css
- [X] T009 [P] Implement fetch wrappers for every route in contracts/bff-api.md in public/js/api.js
- [X] T010 Implement hash router with view lifecycle (cleanup of timers on navigation) and not-found handling in public/js/app.js
- [X] T011 [P] Implement formatting helpers (display names, type badge, stat labels, power/accuracy "—") in public/js/format.js

**Checkpoint**: server starts on 3000, `/api/pokemon` returns 151 entries.

## Phase 3: User Story 1 - Compose a team (P1) 🎯 MVP

**Goal**: Browse/search the 151 Pokémon, build a team of up to 6 with 1–4 learnable moves each, all data visible.
**Independent Test**: quickstart steps 1–3 (builder only).

- [X] T012 [US1] Expose `GET /api/pokemon` and `GET /api/moves` in server/index.js
- [X] T013 [P] [US1] Implement team draft store in localStorage with rules from data-model.md TeamDraft.members, TeamDraft.name, TeamDraft.battles, TeamDraft.opponent in public/js/store.js
- [X] T014 [US1] Implement builder view: searchable Pokédex list (name/number, sprite, types), add/remove/reorder team members (max 6, unique species), member card with types, six base stats and "Lv. 50", move picker filtered to learnset with search showing type, power, accuracy, category (max 4, unique) in public/js/views/builder.js
- [X] T015 [P] [US1] Unit tests for store rules in tests/unit/store.test.js

## Phase 4: User Story 2 - Run a simulation and follow it live (P1)

**Goal**: Name team, pick gym leader (team preview) and battle count, launch, watch status/progress live, cancel.
**Independent Test**: quickstart steps 3–4 and 7.

- [X] T016 [US2] Implement member building & validation (codes/fields per contracts/bff-api.md; Member per data-model.md Member.level=50, Member.types, Member.stats, Member.moves) in server/members.js
- [X] T017 [P] [US2] Unit tests for member building/validation in tests/unit/members.test.js
- [X] T018 [US2] Expose `GET /api/opponents`, `GET/POST /api/simulations`, `GET /api/simulations/:id`, `POST /api/simulations/:id/cancel` in server/index.js
- [X] T019 [US2] Add launch form to builder: team name (1–20), gym leader select with leader team preview, battles input (1–100, default 20), client-side checks, error display per field, navigate to simulation page on success in public/js/views/builder.js
- [X] T020 [US2] Implement simulation view: status badge, progress bar x/total, live score, 1 s polling while queued/running (data-model.md Simulation state transitions), cancel button, simulator-unavailable message in public/js/views/simulation.js

## Phase 5: User Story 3 - Read the results turn by turn (P2)

**Goal**: Summary (W/L/D, win rate), battle list with winner/turns/survivors/KOs, and turn-by-turn battle log.
**Independent Test**: quickstart step 5.

- [X] T021 [US3] Expose `GET /api/simulations/:id/battles/:n` in server/index.js
- [X] T022 [P] [US3] Implement event → sentence formatter (research.md R7) in public/js/format.js
- [X] T023 [P] [US3] Unit tests for event formatter in tests/unit/format.test.js
- [X] T024 [US3] Add results summary and battle table (finished battles clickable, pending ones greyed) to public/js/views/simulation.js
- [X] T025 [US3] Implement battle view: leads with HP, turns with events, HP bars, outcome, prev/next battle links in public/js/views/battle.js

## Phase 6: User Story 4 - Come back to past simulations (P2)

**Goal**: History list newest first; reopen any simulation; reuse its team.
**Independent Test**: quickstart step 6.

- [X] T026 [US4] Implement history view (team name, leader, created date, status, W/L/D, progress; polls every 3 s while any active; empty state) in public/js/views/history.js
- [X] T027 [US4] Add "Reuse team" on simulation view that loads the team into the draft store and opens the builder in public/js/views/simulation.js

## Phase 7: Polish & Cross-Cutting

- [X] T028 [P] Playwright e2e journey (build team, launch, advance clock, read battle, history, cancel) in tests/e2e/journey.spec.cjs with config tests/e2e/playwright.config.cjs
- [X] T029 Responsive layout, loading/empty/error states, accessibility labels in public/styles.css and views
- [X] T030 Run quickstart.md validation end to end and fix findings

## Dependencies & Execution Order

- Setup → Foundational → US1 → US2 → (US3, US4 in parallel) → Polish.
- US2 needs US1's builder/store; US3 and US4 need US2's simulation view and routes.
- Within phases, [P] tasks touch distinct files.

## Parallel Example

- Phase 2: T006, T008, T009, T011 together after T004.
- US3: T022 + T023 alongside T021.

## Implementation Strategy

MVP = Phases 1–4 (compose + launch + follow). Then US3 results, US4 history, then polish.
