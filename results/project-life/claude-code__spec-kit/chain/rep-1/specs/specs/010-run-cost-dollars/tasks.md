# Tasks: Run cost in dollars and weekly spend (Ticket 10)

**Input**: `specs/010-run-cost-dollars/` (plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md)

**Tests**: included — every ticket in this repo ships tests (`npm test`).

## Phase 1: Setup

- [X] T001 Confirm `npm test` is green before changes (repo root)

## Phase 2: Foundational

- [X] T002 Create `public/cost.js` with `runCost(tokens, price)` (research.md R1; data-model.md RunRow.cost_usd: dollars rounded half up to the cent via `roundHalfUp` from `public/estimate.js`, `null` when unknown; missing `cached_tokens` → 0) and `weeklySpend(rows, window)` (data-model.md RunList.spent_week_usd: integer-cent sum, `starts_at ≤ created_at < resets_at`, `null` for missing/invalid window)
- [X] T003 [P] Unit tests for `runCost` and `weeklySpend` in `tests/cost.test.js` (r-0010 → 1.06; cached missing; price missing → null; window bounds; null window; unknown costs skipped; empty → 0)

## Phase 3: User Story 1 — Cost on the run page (P1)

**Goal / Independent test**: `/runs/r-0010` shows "Cost $1.06" after Created; unfinished run "—".

- [X] T004 [US1] In `server/runner.js` add `cost_usd` (data-model.md RunView.cost_usd) to `fetchRunView` using the run's model price from `/v1/models` and `run.result.cost`
- [X] T005 [US1] In `public/render.js` add `['Cost', …formatUsd(r.cost_usd)]` to `RUN_FIELDS` right after Created (contracts/app-http.md) — live refresh via `/api/runs/<id>` picks it up
- [X] T006 [P] [US1] Tests: render.test.js (Cost field order and "—") and server.test.js (run page and `/api/runs/<id>` carry the cost)

## Phase 4: User Story 2 — Cost column in the list (P1)

**Goal / Independent test**: `/` rows end with a Cost cell equal to the run page's value.

- [X] T007 [US2] In `server/runner.js` add `cost_usd` (data-model.md RunRow.cost_usd) to each row in `fetchRunRows`
- [X] T008 [US2] In `public/render.js` append "Cost" to `COLUMNS` and `<td class="col-cost">` to `renderRow`; right-align numbers in `public/style.css`
- [X] T009 [P] [US2] Tests in `tests/render.test.js` and `tests/server.test.js` for the Cost column

## Phase 5: User Story 3 — Spent this week (P2)

**Goal / Independent test**: "Spent this week: $X.XX" above the table equals the sum of the window's run costs; "—" when `/v1/quota` fails.

- [X] T010 [US3] In `server/runner.js` add `fetchRunList(runnerUrl)` → `{ runs, spent_week_usd }` (data-model.md RunList) with a soft `/v1/quota` fetch (contracts/runner-consumed.md)
- [X] T011 [US3] In `public/cost.js` add `renderSpend(total)` → inner HTML "Spent this week: <strong>$X.XX</strong>"
- [X] T012 [US3] In `server/index.js` render `<p id="spend" class="spend" data-field="spent-week">` above `#runs` on `/` and return `spent_week_usd` from `/api/runs` (contracts/app-http.md)
- [X] T013 [US3] In `public/app.js` update `#spend` on each refresh (show it again after a runner error)
- [X] T014 [P] [US3] Tests in `tests/server.test.js`: total over window only, failed runs count, quota down → "—"

## Phase 6: Polish

- [X] T015 Update `README.md` (list Cost column + weekly total, run page Cost)
- [X] T016 Run `npm test` and the quickstart.md checks against the live runner

## Dependencies

T002 → US1, US2, US3. US1 and US2 independent (touch different functions of the same files, so do sequentially). US3 needs T007 (row costs). Polish last.

## Parallel examples

T003 alongside T004; T006/T009/T014 tests can be written alongside their implementation tasks.

## Implementation strategy

MVP = US1 + US2 (per-run cost); then US3 (weekly total); then polish.
