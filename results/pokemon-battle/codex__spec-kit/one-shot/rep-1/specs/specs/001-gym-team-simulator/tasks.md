# Tasks — Gym Team Simulator

## Phase 1 — Setup

- [X] T001 Create the offline startup script and document shell in `start.sh` and `public/index.html`.

## Phase 2 — Foundation

- [X] T002 [P] Implement same-origin catalog, artwork, and simulator routes in `server.mjs`.
- [X] T003 [P] Implement the responsive page shell and shared controls in `public/styles.css`.

## Phase 3 — Compose a team (US1)

A trainer can select Pikachu from 151 species, inspect stats, and equip several eligible moves.

- [X] T004 [US1] Render searchable species and details, referencing `data-model.md` Species.ID, Species.types, Species.base stats, Species.move references in `public/app.js`.
- [X] T005 [US1] Implement members, order and move controls, referencing `data-model.md` Draft.ordered unique species, Draft.ordered unique moves, Move.power, Move.accuracy, and Move.damage class in `public/app.js`.

## Phase 4 — Run a gym simulation (US2)

A valid draft can be submitted and its authoritative progress appears.

- [X] T006 [US2] Implement setup fields, opponent choices and payload validation, referencing `data-model.md` Submitted team.name, Submitted team.members, Submitted team.moves, Submitted team.level, Draft.battle count, and Opponent.ID in `public/app.js`.
- [X] T007 [US2] Implement route-driven live run updates and terminal states, referencing `data-model.md` Simulation.status, Simulation.total and finished counts, and Simulation.simulator timestamps in `public/app.js`.

## Phase 5 — Review and revisit battles (US3)

A trainer can open a run from history and see turns after reloading the battle URL.

- [X] T008 [US3] Render result totals and individual battles, then open a finished battle and display its log, referencing `data-model.md` Simulation.ordered battle summaries, Battle.number, and Battle.ordered turns in `public/app.js`.
- [X] T009 [US3] Implement authoritative history and missing-run recovery in `public/app.js`.

## Phase 6 — Polish and verification

- [X] T010 Execute the validation scenarios in `specs/001-gym-team-simulator/quickstart.md` and verify the startup contract in `start.sh`.

## Dependencies and execution

Setup precedes the shared foundation. Compose a team before wiring submission and live status, then add results and history. Server routes and styles can be developed in parallel after the shell. For US1, catalog reads and layout are independent. For US2, opponent relay and progress layout are independent. For US3, transcript transport and event presentation are independent. Deliver the builder first, then connect a complete challenge, then verify all return paths.
