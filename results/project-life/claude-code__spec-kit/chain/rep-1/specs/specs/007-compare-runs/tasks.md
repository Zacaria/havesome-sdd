# Tasks: Compare two runs

**Input**: specs/007-compare-runs/ (plan.md, spec.md, research.md, data-model.md, contracts/)
**Tests**: included (project convention: every ticket ships `node --test` coverage).

## Phase 1: Setup

- [X] T001 Create empty modules public/compare.js and public/compare-page.js and the test file tests/compare.test.js

## Phase 2: Foundational

- [X] T002 Extend RunView with data-model.md RunView.tests, RunView.duration_s, RunView.input_tokens, RunView.output_tokens (from runner `result`) in server/runner.js
- [X] T003 [P] Extract G5 `formatSeconds(total)` from `formatDuration` (behaviour unchanged) in public/render.js

## Phase 3: User Story 1 — Pick two runs and compare (P1) 🎯 MVP

**Independent test**: tick two runs, press Compare, land on `/compare?a=<older>&b=<newer>` with the table per contracts/app-http.md.

- [X] T004 [P] [US1] Unit tests: formatting (tests, G5 duration, comma tokens, signed diffs, "0", "—"), `comparisonRows` order/captions/empty diffs, `orderPair` older-first, in tests/compare.test.js
- [X] T005 [P] [US1] Render tests: leading "Select <id>" checkbox per row, `checked` kept for selected ids, COLUMNS unchanged, in tests/render.test.js
- [X] T006 [US1] Implement `formatTests`, `formatTokens`, `signed`, `comparisonRows(a, b)` (data-model.md ComparisonRow.caption/a/b/diff), `orderPair`, `validPair`, `renderComparison(a, b)` in public/compare.js
- [X] T007 [US1] Add leading checkbox cell (`name="run"`, `form="compare-form"`, aria-label "Select <id>") and `renderRuns(rows, { selected })` in public/render.js
- [X] T008 [US1] List page: `#compare-form` (GET /compare) with disabled "Compare" button above the table, in server/index.js
- [X] T009 [US1] Keep ticks across refresh and enable Compare iff exactly two ticked (data-model.md Selection) in public/app.js
- [X] T010 [US1] Routes `GET /compare?run=&run=` → 303 ordered, `GET /compare?a=&b=` page in server/index.js
- [X] T011 [P] [US1] Styles for `table.compare` and the selection column in public/style.css
- [X] T012 [US1] Server tests: list has checkboxes + disabled Compare; run=…&run=… redirect; comparison table content, in tests/server.test.js

## Phase 4: User Story 2 — Share by link (P2)

- [X] T013 [US2] Error handling: 400 "Pick two different runs to compare." (missing/same id), 404 "Run not found", runner-down banner, in server/index.js
- [X] T014 [US2] Server tests for 400/404/runner down on `/compare`, in tests/server.test.js

## Phase 5: User Story 3 — Unfinished / failed runs (P3)

- [X] T015 [US3] `GET /api/compare?a=&b=` JSON route (contracts/app-http.md) in server/index.js
- [X] T016 [US3] Poll `/api/compare` every 2 s until both runs done/failed in public/compare-page.js
- [X] T017 [US3] Tests: "—" and empty diffs for unfinished run, failed run with tokens but no tests; /api/compare responses, in tests/compare.test.js and tests/server.test.js

## Phase 6: Polish

- [X] T018 Update README.md pages section with the selection and `/compare`
- [X] T019 Run `npm test` and the quickstart.md checks against the fake runner

## Dependencies

T001 → T002/T003 → US1 (T006 before T008–T010) → US2 → US3 → Polish. Parallel: T004, T005, T011, T003.

## Implementation Strategy

MVP = Phase 3 (US1). US2 and US3 harden the same page.
