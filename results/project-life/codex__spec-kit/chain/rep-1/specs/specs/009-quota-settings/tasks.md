# Tasks — Configurable harness quota warnings

## Foundation

- [x] T001 Implement validated, persistent overrides in `quota-settings.mjs` and ignore runtime storage in `.gitignore`.

## User Story 1 — Set a weekly quota threshold (P1)

- [x] T002 [US1] Expose harness settings and Settings assets in `server.mjs`.
- [x] T003 [US1] Add per-harness editing and feedback in `public/settings.html` and `public/settings.js` with layout in `public/styles.css`.
- [x] T004 [US1] Add Settings navigation in `public/index.html`, `public/new-run.html`, `public/run-detail.html`, and `public/compare-runs.html`.

## User Story 2 — Confirm an above-threshold start (P1)

- [x] T005 [US2] Replace the fixed threshold in `public/run-quota.js` and enforce confirmation for creation and retry in `server.mjs`.
- [x] T006 [US2] Add confirmation and cancellation flows in `public/new-run.js` and `public/run-detail.js`.

## Verification

- [x] T007 Check the Settings, start, and retry scenarios in `quickstart.md` against a controlled runner fixture.

## Dependencies

T001 precedes both stories. Complete T002 before wiring T003. T004 is independent of T003 once the route exists. T005 defines the behavior consumed by T006. T007 follows both stories. Verify US1 with a save and reload, then verify US2 with a cancelled and a confirmed start.
