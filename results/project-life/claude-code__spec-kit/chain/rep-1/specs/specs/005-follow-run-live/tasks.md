# Tasks: Follow a run live

**Input**: Design documents from `/specs/005-follow-run-live/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/app-http.md

**Tests**: included for the pure formatting/timeline logic and the routes against the stub runner, because the PO rules (G5, labels, "Waiting"/"in progress"/"Failed"/"Reason: ") are exact — same convention as tickets 1–4.

## Phase 1: Setup

- [X] T001 No setup needed (no dependencies, existing layout); confirm `npm test` passes before changes

## Phase 2: Foundational

- [X] T002 Pass the runner's phases and failure through in `fetchRunView` as data-model.md `RunView.phases` and `RunView.failure` in /app/server/runner.js
- [X] T003 [P] Add `formatClock(iso)` (`HH:MM:SS` UTC) and `formatDuration(startIso, endIso)` (G5) per research.md R3 in /app/public/render.js

## Phase 3: User Story 1 — See a run's phase timeline (P1) 🎯 MVP

**Goal**: The run page shows the four-row timeline with start, duration/state and the failure reason.
**Independent Test**: Open a done, an in-progress and a failed run; rows match the runner's phase times and spec scenarios 1–4.

- [X] T004 [P] [US1] Unit tests for `formatClock`, `formatDuration` (0s, 30s, 59s, 1m 00s, 4m 00s, 75m 00s, bad input), `timelineRows` (done, current, queued-only, failed in build, failed while queued, failed without failure.phase) and `renderTimeline` (labels, "Reason: " escaped, no reason line when none) in /app/tests/render.test.js
- [X] T005 [US1] Implement `timelineRows(view)` per research.md R2 producing data-model.md `TimelineRow` (name, label, state, started_at, start, value) from data-model.md `RunView.phases`/`RunView.failure`, plus `renderTimeline(view)` and `renderRunBody(view)` (details + timeline) per contracts/app-http.md in /app/public/render.js
- [X] T006 [US1] Render `renderRunBody` inside `#run` and add `data-status` on `#run` in /app/server/index.js
- [X] T007 [P] [US1] Timeline styles (states waiting/none muted, failed in red, reason line) in /app/public/style.css
- [X] T008 [US1] Route tests: `/runs/{id}` contains the timeline rows for a done/in-progress/failed stub run, `data-status`, "Reason: "; `/api/runs/{id}` includes `phases` and `failure` in /app/tests/server.test.js

## Phase 4: User Story 2 — The run page follows the run until it ends (P1)

**Goal**: 2 s refresh of details + timeline; stops at done/failed.
**Independent Test**: Start a run on the fake runner; page advances without reload and stops polling at Done/Failed.

- [X] T009 [US2] In /app/public/run-page.js: `POLL_MS = 2000`, render with `renderRunBody`, update `data-status`, stop the timer (and ignore visibility refreshes) once the status is done/failed, and don't start polling when the server-rendered `data-status` is already done/failed
- [X] T010 [US2] Export the terminal-status check (`isFinished(status)`) from /app/public/render.js and unit-test it in /app/tests/render.test.js

## Phase 5: User Story 3 — The runs list stays current (P2)

**Goal**: list refreshes every 2 s.
**Independent Test**: list shows a status change / new run within ~2 s.

- [X] T011 [P] [US3] Set `POLL_MS = 2000` in /app/public/app.js

## Phase 6: Polish

- [X] T012 Update README (run page: timeline, live until done/failed; 2 s refresh) in /app/README.md
- [X] T013 Run `npm test` and the quickstart.md against the fake runner (/opt/runner/server.mjs)

## Dependencies

- T002, T003 → T005 → T006 → T008; T005 → T009/T010. T011 independent. T012–T013 last.
- Parallel: T003 ∥ T002; T004 ∥ T007 ∥ T011.

## Implementation Strategy

MVP = US1 (timeline on first render). Then US2 (live follow + stop), then US3 (interval change), then polish.
