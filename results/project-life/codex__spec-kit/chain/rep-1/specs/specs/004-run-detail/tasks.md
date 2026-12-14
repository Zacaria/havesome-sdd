# Tasks: A page per run

## Setup and Foundation

- [x] T001 Confirm runner lookup and creation contracts in research.md and contracts/run-detail.md.

## User Story 1 - Inspect a run

- [x] T002 [US1] Serve the detail page and proxy lookup by Run.id (data-model.md) in server.mjs.
- [x] T003 [P] [US1] Render Run.label, Run.config, Run.status, and Run.created_at (data-model.md), and handle loading and errors in public/run-detail.html and public/run-detail.js.
- [x] T004 [P] [US1] Link each Run.id (data-model.md) to its detail page in public/runs.js and style the page in public/styles.css.

## User Story 2 - See a newly started run

- [x] T005 [US2] Return the created Run.id (data-model.md) in server.mjs and navigate to it from public/new-run.js.

## Verification

- [x] T006 Verify lookup, navigation, creation, and failure handling using quickstart.md.

T001 precedes development. The detail rendering and list-link work can proceed independently once the route is defined. Creation navigation depends on that route. Verify both stories after integration.
