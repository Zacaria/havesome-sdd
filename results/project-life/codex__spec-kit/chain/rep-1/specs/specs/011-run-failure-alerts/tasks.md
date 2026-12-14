# Tasks: Run Failure Alerts

## Phase 1: Setup

- [X] T001 Register the shared alert module in `server.mjs`.

## Phase 2: Foundational

- [X] T002 Implement browser persistence for observations, alerts, and dismissals in `public/run-failure-alerts.js` following `data-model.md` (`Observation.runId`, `FailureAlert.runId`, `FailureAlert.label`, `Dismissal.runId`).

## Phase 3: User Story 1 - Notice a failed run anywhere in the app

- [X] T003 [US1] Detect transitions from successful run list snapshots in `public/run-failure-alerts.js` and reuse the list request in `public/runs.js`.
- [X] T004 [US1] Integrate the shared module on all routes in `public/index.html`, `public/settings.html`, `public/new-run.html`, `public/run-detail.html`, and `public/compare-runs.html`.
- [X] T005 [US1] Render and announce persistent notices in `public/run-failure-alerts.js` with responsive styling in `public/styles.css`.

## Phase 4: User Story 2 - Open the failed run

- [X] T006 [US2] Link each alert to its detail page in `public/run-failure-alerts.js`.

## Phase 5: User Story 3 - Dismiss an alert

- [X] T007 [US3] Add independent dismissal and synchronize changes across tabs in `public/run-failure-alerts.js`.

## Final Phase: Verification

- [X] T008 Run browser acceptance and recovery checks from `specs/011-run-failure-alerts/quickstart.md`.

## Dependencies & Execution Order

Setup and persistence precede alert detection. All routes share the same alert module. Run acceptance checks after link and dismissal behavior are in place.
