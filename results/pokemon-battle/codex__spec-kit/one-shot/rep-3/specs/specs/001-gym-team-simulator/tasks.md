# Tasks — Gym Team Simulator

## Phase 1 — Setup

- [X] T001 Set up offline launch in `start.sh` and repository ignores in `.gitignore`.

## Phase 2 — Foundations

- [X] T002 Serve the UI, proxy local assets and simulation requests, and hydrate eligible Pokémon details in `server.mjs` using data-model.md `Species.id`, `Species.types`, `Species.stats`, `Species.moves`, `Move.name`, `Move.type`, `Move.power`, `Move.accuracy` and `Move.damage_class`.

## Phase 3 — Compose a team

**Independent validation** Search the original catalog and add a species with four different eligible moves.

- [X] T003 [US1] Create the responsive builder layout in `public/index.html` and `public/styles.css`.
- [X] T004 [US1] Add catalog search, details, move editing and draft retention in `public/app.js` using data-model.md `Team.name`, `Team.members`, `Member.level` and `Member.moves`.

## Phase 4 — Start and follow a simulation

**Independent validation** Submit a valid team, advance the clock and see reported completion.

- [X] T005 [US2] Implement setup, simulator payload assembly, submission and live status in `public/app.js` using data-model.md `Simulation.opponent`, `Simulation.battles`, `Simulation.status` and `Simulation.progress`.

## Phase 5 — Review and revisit

**Independent validation** Open an earlier run and inspect a finished battle after a reload.

- [X] T006 [US3] Render history, results and turn logs in `public/app.js` and `public/styles.css` using data-model.md `Simulation.results` and `Battle.log`.

## Final Phase — Integration

- [X] T007 Verify the workflow in `specs/001-gym-team-simulator/quickstart.md` against the local services, including a clock jump, history reload and offline assets.

## Dependencies

Foundations follow setup. Team composition provides the submission state. The live route supplies the result model for history and logs. Verify the integrated app last.
