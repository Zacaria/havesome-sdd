# Tasks: Follow a Run Live

**Input**: [Specification](spec.md), [plan](plan.md), [data model](data-model.md), and [contract](contracts/live-runs.md).

## Phase 1: Setup

- [x] T001 Confirm the existing run endpoints and asset entry points in `server.mjs`.

## Phase 2: Foundation

- [x] T002 Confirm phase vocabulary and missing timing cases against the local runner and `data-model.md`.

## Phase 3: Phase timeline (P1)

**Independent test**: Open completed and failed runs and compare their phase timing with the runner response.

- [x] T003 [US1] Add timeline markup and responsive styling in `public/run-detail.html` and `public/styles.css`.
- [x] T004 [US1] Render start time, duration and pending states from phase records in `public/run-detail.js`.

## Phase 4: Live detail (P1)

**Independent test**: Advance an active run while the page stays open and observe refreshes stop at a terminal state.

- [x] T005 [US2] Schedule serial detail refreshes, tick elapsed time and recover from transient errors in `public/run-detail.js`.

## Phase 5: Live list (P2)

**Independent test**: Change status and add a run while the list is open.

- [x] T006 [P] [US3] Schedule serial list refreshes and preserve current content on errors in `public/runs.js`.

## Final verification

- [x] T007 Exercise timing, live updates, both terminal states and recovery using `specs/005-follow-run-live/quickstart.md`.

## Dependencies and strategy

T001 and T002 establish the data contract. Deliver the timeline through T003 and T004, then add detail polling with T005. T006 can proceed independently in the list script once the contract is established. T007 follows all three stories.
