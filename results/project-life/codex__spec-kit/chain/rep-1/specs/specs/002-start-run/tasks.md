# Tasks: Start a run

## Phase 1: Setup

- [X] T001 Confirm static entry points and runner configuration in `server.mjs`.

## Phase 2: Foundational

- [X] T002 Add the catalog proxy in `server.mjs`.

## Phase 3: User Story 1 — Start a run from the list

- [X] T003 [US1] Add the form route and proxy creation in `server.mjs` using [RunRequest.label, RunRequest.case, RunRequest.harness, RunRequest.approach, RunRequest.model, RunRequest.protocol](data-model.md#runrequest).
- [X] T004 [US1] Add list navigation and form markup in `public/index.html` and `public/new-run.html`, with styling in `public/styles.css`.
- [X] T005 [US1] Implement catalog loading, harness-aware model selection, submission and redirect in `public/new-run.js` using [RunRequest.label and RunRequest.model](data-model.md#runrequest).

## Phase 4: User Story 2 — Understand a refusal

- [X] T006 [US2] Forward runner refusals and handle uncertain outcomes in `server.mjs`. Show the returned message, retain inputs, and allow retry in `public/new-run.js`.

## Phase 5: Verification

- [X] T007 Exercise both stories and catalog retry using the runner fixture scenarios in `quickstart.md`.

## Dependencies & Execution Order

T001 → T002 → T003 and T004 → T005 → T006 → T007.
