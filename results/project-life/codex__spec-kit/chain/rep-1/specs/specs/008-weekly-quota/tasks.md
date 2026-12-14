# Tasks — Weekly Harness Quota

## Phase 1 — Setup

The feature uses the existing Node server and browser modules.

## Phase 2 — Foundation

- [x] T001 Share quota estimate and limit logic in `public/run-quota.js` and serve it from `server.mjs`.
- [x] T002 Load runner usage and project in-flight usage in `server.mjs`.

## Phase 3 — Prevent over-limit starts (US1)

- [x] T003 [US1] Serialize new starts per harness, recheck quota, and return explainable refusals in `server.mjs`.
- [x] T004 [US1] Disable Start run on over-limit or unverifiable projections and handle quota refusals in `public/new-run.html` and `public/new-run.js`.

## Phase 4 — Show selected harness usage (US2)

- [x] T005 [US2] Serve current and pending usage in `server.mjs`.
- [x] T006 [US2] Display the selected harness's usage and handle unavailable and refreshed results in `public/new-run.html` and `public/new-run.js`.

## Phase 5 — Verification

- [x] T007 Verify selection, retry, stale preview, boundary, concurrent requests, and unavailable inputs using `specs/008-weekly-quota/quickstart.md`.

## Dependencies

T001 → T002 → T003 and T005. T004 and T006 integrate with T005. Complete T007 after both stories.
