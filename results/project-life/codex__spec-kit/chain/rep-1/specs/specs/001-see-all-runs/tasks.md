# Tasks: See all runs

## Phase 1 — Setup

- [x] T001 Create the offline startup entry point in `start.sh`.

## Phase 2 — Foundation

- [x] T002 Serve local assets and adapt the runner list in `server.mjs`.

## Phase 3 — User Story 1 (P1)

**Independent test**: Open the home page and compare every row and its position with the runner history.

- [x] T003 [US1] Create the accessible run list layout in `public/index.html`.
- [x] T004 [US1] Render all run fields and loading, empty, and retry states in `public/runs.js`.
- [x] T005 [US1] Style the responsive list and text status indicators in `public/styles.css`.

## Phase 4 — Verification

- [x] T006 Verify startup, the runner adapter, and the scenarios in `quickstart.md`.

T001 and T002 enable startup. T003 supplies the markup used by T004 and T005. T006 follows the implementation.
