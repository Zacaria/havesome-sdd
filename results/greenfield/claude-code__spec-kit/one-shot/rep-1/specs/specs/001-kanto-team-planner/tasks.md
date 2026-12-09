# Tasks: Kanto Team Planner

**Input**: Design documents from `/specs/001-kanto-team-planner/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Unit tests for the core logic (type math, team rules) are included because SC-003 requires multipliers that are correct for every Pokémon.

## Phase 1: Setup

- [X] T001 Create `package.json` (type module, scripts `start`/`test`), `.gitignore` (data/), and the directory layout from plan.md
- [X] T002 Create `start.sh` (exec node server/index.js, PORT default 3000, executable)

## Phase 2: Foundational (blocks all stories)

- [X] T003 [P] Implement the pure formatting helpers (display-name fallback, ability label + "(hidden)", dm→m, hg→kg, flavour text cleanup, `#006` padding) in `server/format.js` (data-model.md Pokemon.height, Pokemon.weight, Pokemon.abilities)
- [X] T004 Implement the dataset builder (fetch 151 pokemon + species + 18 types with concurrency/retries, modern types only, file cache `data/kanto.json`) in `server/dataset.js` (data-model.md Pokemon.*, Type.*)
- [X] T005 Implement the HTTP server: `/api/dataset`, `/api/health`, `/media/*` proxy, static files, SPA fallback, per contracts/http-api.md in `server/index.js`
- [X] T006 [P] Implement the pure type chart module (chart from relations, defensive multiplier, multiplier labels, defenses grouping) in `public/js/typechart.js` (data-model.md Type.doubleTo..noneFrom)
- [X] T007 [P] Create the design system CSS (tokens, header/nav pills, eyebrow, titles with a coral dot, cards, 18 type colours, chips, buttons, grids, responsive 390/1280) in `public/css/styles.css`
- [X] T008 Create `public/index.html`, the router + shell (header nav with the team count, link interception, not-found view) in `public/js/app.js`, the data store in `public/js/data.js`, DOM helpers in `public/js/ui.js` (loading + error-with-Retry states)
- [X] T009 [P] Unit tests for the type chart (Charizard Rock 4×, Ground 0×; Gengar; dual cancellation) in `tests/unit/typechart.test.js`

## Phase 3: User Story 1 – Team + weakness analysis (P1) 🎯 MVP

**Independent test**: add the 6 mockup Pokémon → analysis shows Rock as the major threat; Not covered: Normal, Ghost, Electric, Psychic, Dragon, Dark.

- [X] T010 [P] [US1] Implement the team rules + persistence (add/remove, no duplicates, max 6, name default "My team" max 20, sanitising load, change events) in `public/js/team.js` (data-model.md Team.name, Team.members)
- [X] T011 [P] [US1] Implement the team analysis (rows, weak/resist counts, majorThreats sort, notCovered) in `public/js/typechart.js` (data-model.md TeamAnalysis.majorThreats, TeamAnalysis.notCovered)
- [X] T012 [P] [US1] Unit tests for team rules and analysis (mockup team expectations, ordering, empty texts) in `tests/unit/team.test.js`
- [X] T013 [US1] Team view (Team name input, Analyse weaknesses, 6 numbered slots, Remove, empty slots) in `public/js/views/team.js`
- [X] T014 [US1] Analysis view (Major threats / "No major threats.", Not covered / "Every type is covered.", Type defenses table with member columns + Weak + Resist, empty-team state) in `public/js/views/analysis.js`

## Phase 4: User Story 2 – Browse & search (P1)

- [X] T015 [US2] Pokédex view (eyebrow, title, search by name/number, single-select type filter chips, "Showing X of 151", card grid with Add-to-team, empty state) in `public/js/views/pokedex.js`

## Phase 5: User Story 3 – Detail (P2)

- [X] T016 [US3] Detail view (artwork circle, eyebrow, name, genus, chips, description, Height/Weight/Abilities, Add to team/Compare, Base stats bars + total, Type defenses card, prev/next, not-found) in `public/js/views/detail.js`

## Phase 6: User Story 4 – Type guide (P2)

- [X] T017 [US4] Type view (coloured banner "THE TYPE GUIDE / NN", Attacking/Defending cards with "None", Kanto Pokémon of the type, an index of all types) in `public/js/views/type.js`

## Phase 7: User Story 5 – Compare (P3)

- [X] T018 [US5] Compare view (Left/Right selects, URL sync, VS cards, total sentence, stats table with higher highlight + "+diff" chip, prompt when one side is empty) in `public/js/views/compare.js`

## Phase 8: Polish

- [X] T019 [P] Integration tests for the server endpoints (dataset 151/18, Clefairy fairy, SPA fallback, media proxy) in `tests/integration/server.test.js`
- [X] T020 Run the quickstart.md validation; visual check against `po-files/` at 1280 and 390 using a headless render if available
- [X] T021 Remove leftover hard-coded values, check accessibility (labels, alt text, focus styles) across `public/`

## Dependencies

Setup → Foundational → US1 (MVP) → US2 → US3/US4/US5 (independent of each other). Views depend on T006–T008; US1 views also depend on T010–T011.

## Parallel examples

- Foundational: T003, T006, T007, T009 together.
- US1: T010, T011, T012 together, then T013/T014.
- US3, US4, US5 views can be built in parallel after US2.

## Implementation strategy

Deliver the MVP (US1 plus the shell) first, then add the browse, detail, type and compare views, with tests run after each phase.
