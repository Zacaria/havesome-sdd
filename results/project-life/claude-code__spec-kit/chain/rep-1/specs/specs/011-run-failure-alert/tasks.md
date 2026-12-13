# Tasks: Alert when a run fails (Ticket 11)

**Input**: Design documents from `specs/011-run-failure-alert/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/app-http.md, quickstart.md

**Tests**: included for the pure logic (state transitions, text, markup) and the server changes, as in Tickets 1–10, because the PO rules R11.1/R11.3 are exact.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Confirm the baseline: `npm test` passes before changes (repo root)

## Phase 2: Foundational (blocking)

- [X] T002 Add `failure_reason` (data-model.md `RunRow.failure_reason`: runner `failure.reason`, else null) to each row in `fetchRunRows` in /app/server/runner.js
- [X] T003 [P] Test `/api/runs` rows carry `failure_reason` (failed run with reason → string; other runs → null) in /app/tests/server.test.js
- [X] T004 In `layout()` add `<div id="failure-alerts" class="failure-alerts" aria-live="assertive"></div>` after the header and `<script type="module" src="/static/failure-alerts-page.js">` on every page per contracts/app-http.md, in /app/server/index.js
- [X] T005 [P] Test every HTML page (list, run, run not found, new run, settings, compare) contains the #failure-alerts container and the watcher script, in /app/tests/server.test.js

## Phase 3: User Story 1 — Be alerted when a run fails, on any page (P1) 🎯 MVP

**Goal**: an alert `r-0012 "Mini plan" failed: <reason>` appears on whatever page is open within 5 s of the failure.
**Independent Test**: with any page open, a running run turns failed on the runner → alert appears without reload; already-failed runs never alert.

- [X] T006 [P] [US1] Tests for `alertText` (with/without reason, R11.1), `renderFailureAlerts` (markup per contracts/app-http.md, escaping, newest first, empty → ''), and `nextWatchState` (baseline when absent/stale/wrong version, transition to failed raises one alert, new already-failed id raises, no duplicate alert, `known` replaced by the latest list) in /app/tests/failure-alerts.test.js
- [X] T007 [US1] Implement `STORAGE_KEY`, `STALE_MS` (180000), `alertText(alert)`, `renderFailureAlerts(alerts)`, `nextWatchState(state, runs, now)` → `{ state, added }` and `loadWatchState(storage)` / `saveWatchState(storage, state)` (corrupt or wrong `v` → null) per data-model.md `WatchState.v`, `WatchState.alive_at`, `WatchState.known`, `WatchState.alerts` and `FailureAlert.id`/`FailureAlert.label`/`FailureAlert.reason`, in /app/public/failure-alerts.js
- [X] T008 [US1] Implement the watcher in /app/public/failure-alerts-page.js: on load render stored alerts into #failure-alerts; every 2 s (and on becoming visible) fetch `/api/runs`, run `nextWatchState` on the freshest stored state, save, re-render; on fetch failure only bump `alive_at` (research.md R5); keep working in memory if storage throws
- [X] T009 [P] [US1] Style `.failure-alerts` (fixed bottom-right, stacked, above content, max-width, readable on small screens) and `.failure-alert` in /app/public/style.css

## Phase 4: User Story 2 — Open the failed run from the alert (P1)

**Independent Test**: "Open run" opens /runs/<id>; the alert is still there (R11.3).

- [X] T010 [US2] Ensure the "Open run" link uses `runPath(id)` and that nothing dismisses on open; covered by the markup test in /app/tests/failure-alerts.test.js and implemented in /app/public/failure-alerts.js

## Phase 5: User Story 3 — Dismiss the alert (P1)

**Independent Test**: Dismiss → gone; navigate/reload/other tab → not back.

- [X] T011 [P] [US3] Tests for `dismissAlert(state, id)` (removes only that alert, keeps `known[id] = 'failed'` so a later tick does not re-raise it) in /app/tests/failure-alerts.test.js
- [X] T012 [US3] Implement `dismissAlert` per data-model.md `WatchState.alerts` / `WatchState.known` in /app/public/failure-alerts.js
- [X] T013 [US3] Wire "Dismiss" buttons (event delegation on #failure-alerts, load-modify-save) and re-render on the `storage` event for other tabs, in /app/public/failure-alerts-page.js

## Phase 6: Polish

- [X] T014 [P] Document Ticket 11 (alerts, browser storage, wording) in /app/README.md
- [X] T015 Run `npm test` and the quickstart.md scenarios against the runner

## Dependencies

- T002–T005 before US phases; T007 before T008, T010, T012; T012 before T013.
- US2 and US3 build on US1's module and watcher; each is testable on its own once US1 lands.

## Parallel examples

- T003 ∥ T005 (different tests, same file → run sequentially if editing conflicts); T006 ∥ T009; T011 ∥ T014.

## Implementation strategy

MVP = Phases 1–3 (alerts appear). Then US2 (link) and US3 (dismiss), then polish.
