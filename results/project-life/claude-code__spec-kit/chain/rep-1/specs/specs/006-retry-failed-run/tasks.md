# Tasks: Retry a failed run

**Input**: Design documents from `specs/006-retry-failed-run/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: included (project convention: every ticket adds offline `node --test` coverage).

## Phase 1: Setup

(none — existing project)

## Phase 2: Foundational

- [X] T001 Pass `attempt` (default 1), `retry_of`, `retried_by` through in `fetchRunView` (data-model.md RunView.attempt, RunView.retry_of, RunView.retried_by) and `attempt` in `fetchRunRows` (data-model.md RunRow.attempt) in server/runner.js
- [X] T002 Add `retryRun(runnerUrl, id)` calling `POST /v1/runs/{id}/retry` (contracts/runner-consumed.md): 2xx → new run, 4xx → `RunnerRefused` (status, code, message as is), else/unreachable → `RunnerUnavailable`, in server/runner.js

## Phase 3: User Story 1 — Retry a failed run in one click (P1) 🎯 MVP

**Independent test**: failed run page → press Retry → `/runs/<new id>` with same values, status Queued.

- [X] T003 [P] [US1] Tests: Retry form shown only on failed, not-retried runs, placed after the reason; "Retried as" instead when retried, in tests/render.test.js
- [X] T004 [P] [US1] Tests: `POST /runs/<id>/retry` → 303 to new run; 409 refusal re-renders page with runner message in `role="alert"`; runner down → 502 with "Can't reach the runner. The run was not retried."; GET → 405, in tests/server.test.js
- [X] T005 [US1] Render the Retry form / "Retried as <id>" under the reason in `renderTimeline` per contracts/app-http.md in public/render.js
- [X] T006 [US1] Add `POST /runs/<id>/retry` route (research.md R3) and an `alert` option to `runPage` in server/index.js
- [X] T007 [US1] On submit disable the Retry button and show "Retrying…"; restore on `pageshow` persisted, in public/run-page.js
- [X] T008 [P] [US1] Styles for `.retry` form and `.retried-as` in public/style.css

## Phase 4: User Story 2 — See which run is a retry of which (P1)

**Independent test**: retry page shows "Retry of <orig>" linked; list shows "(attempt 2)".

- [X] T009 [P] [US2] Tests: "Retry of" row after "Created" only when `retry_of`; list "(attempt N)" only when N > 1, in tests/render.test.js
- [X] T010 [US2] Add the "Retry of" field (data-model.md RunView.retry_of) to the run details and "(attempt N)" (data-model.md RunRow.attempt) to the list label cell in public/render.js
- [X] T011 [US2] Server test: run page and list carry the links from the stub runner's `retry_of`/`retried_by`/`attempt`, in tests/server.test.js

## Phase 5: Polish

- [X] T012 Update README.md pages description (Retry, Retry of / Retried as, attempt)
- [X] T013 Run `npm test` and the quickstart against the fake runner (specs/006-retry-failed-run/quickstart.md)

## Dependencies

T001–T002 → US1 and US2. US1 and US2 both touch public/render.js (do T005 then T010). Polish last.

## Parallel examples

- US1: T003, T004, T008 together.
- US2: T009 alongside T005.

## Strategy

MVP = US1 (retry works). Then US2 (lineage), then polish.
