# Tasks: Retry a Failed Run

## Phase 1: Setup

- [x] T001 Confirm the retry endpoint and detail record contract in `specs/006-retry-failed-run/contracts/retry-run.md`.

## Phase 2: User Story 1

- [x] T002 [US1] Route retry requests to the runner and reuse run creation response handling in `server.mjs`.
- [x] T003 [US1] Add the eligible Retry action, pending state, error feedback, and success navigation in `public/run-detail.html` and `public/run-detail.js`.

## Phase 3: User Story 2

- [x] T004 [US2] Render links to the predecessor and successor from the runner's detail record in `public/run-detail.html` and `public/run-detail.js`.

## Phase 4: Verification

- [x] T005 Verify both stories, ineligible sources, and refusal handling following `specs/006-retry-failed-run/quickstart.md`.

## Dependencies

T001 precedes T002. T003 uses T002. T004 uses the existing detail response and follows T003 because they edit the same files. T005 follows implementation.
