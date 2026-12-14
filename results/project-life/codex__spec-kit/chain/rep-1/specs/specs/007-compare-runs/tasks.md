# Tasks: Compare two runs

## Phase 1 — Setup

- [x] T001 Register the comparison page and module routes in server.mjs.

## Phase 2 — User Story 1

- [x] T002 [US1] Add accessible two-run selection, refresh handling, and comparison navigation in public/index.html and public/runs.js.
- [x] T003 [US1] Render configuration and results with differences in public/compare-runs.html and public/compare-runs.js.

## Phase 3 — User Story 2

- [x] T004 [US2] Load the ordered IDs from the shareable URL and provide error and retry states in public/compare-runs.js.

## Phase 4 — Polish and verification

- [x] T005 Style the selection controls and comparison table in public/styles.css.
- [x] T006 Verify list behavior, comparison values, and shared links using specs/007-compare-runs/quickstart.md.

T001 precedes both user stories. T002 opens the URL consumed by T004. T003 renders results fetched by T004. T005 and T006 follow the user stories.
