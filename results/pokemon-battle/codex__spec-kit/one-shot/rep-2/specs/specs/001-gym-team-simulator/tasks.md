# Tasks — Gym Team Simulator

## Setup

- [X] T001 Create the port-3000 launcher and offline static application shell in `start.sh`, `server.mjs`, and `public/index.html`.

## Foundation

- [X] T002 [P] Implement local service requests and catalog field mapping in `public/api.js` for Catalog Pokémon and Move in [data-model.md](data-model.md).
- [X] T003 [P] Implement the responsive page frame and reusable controls in `public/styles.css`.

## User Story 1 — Build a team

Independent check: Add species, inspect stats, pick moves, and verify limits.

- [X] T004 [US1] Implement searchable catalog, ordered roster, move picker and stats in `public/builder.js`, enforcing Draft member and move constraints in [data-model.md](data-model.md).

## User Story 2 — Run a gym simulation

Independent check: Submit a valid draft and follow progress.

- [X] T005 [US2] Implement setup fields and payload assembly in `public/builder.js` for Draft name, leader and battle count in [data-model.md](data-model.md).
- [X] T006 [US2] Implement navigation, simulator progress polling and service feedback in `public/app.js` and `public/results.js` using Simulation status and progress in [data-model.md](data-model.md).

## User Story 3 — Review results and reopen a simulation

Independent check: Reload a saved simulator URL and open its finished battle log.

- [X] T007 [US3] Render aggregate results, history and battle summaries in `public/results.js` from Simulation results in [data-model.md](data-model.md).
- [X] T008 [US3] Render every Battle event in chronological order in `public/results.js` per [data-model.md](data-model.md).

## Polish

- [X] T009 Run the offline browser flow and responsive checks in `specs/001-gym-team-simulator/quickstart.md`.

## Dependencies and delivery

Complete setup and foundation before the builder. T002 and T003 can run independently. Build and verify the roster before enabling submission. Result and log rendering can be developed on sample responses while submission is integrated. Finish with the full quickstart.
