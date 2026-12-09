# Tasks — Kanto Team Planner

## Setup and foundation

- [X] T001 Create the launcher and HTTP server in start.sh and server.mjs.
- [X] T002 Normalize Pokémon IDs, measurements, types, stats, and type relations from the frozen service in server.mjs. See [data model](data-model.md).
- [X] T003 Build the navigation, loading state, and error recovery in public/index.html and public/app.mjs.

## Story 1 — Team and weaknesses (P1)

- [X] T004 [US1] Derive member effectiveness and aggregate weakness counts in public/matchups.mjs.
- [X] T005 [US1] Enforce six unique ordered IDs, persist the team, and show slots, removal, and matchup summaries in public/app.mjs. See [data model](data-model.md).

## Story 2 — Pokédex (P2)

- [X] T006 [US2] Render searchable cards and entry details in public/app.mjs.

## Story 3 — Type Chart (P3)

- [X] T007 [US3] Render type selection and directional matchups in public/app.mjs.

## Story 4 — Comparison (P3)

- [X] T008 [US4] Render two independent selections and six aligned stats in public/app.mjs. See [data model](data-model.md).

## Integration

- [X] T009 Style the responsive interface in public/style.css.
- [X] T010 Verify port 3000 startup and the workflows in specs/001-kanto-team-planner/quickstart.md.

## Dependencies and checks

T001–T003 establish the foundation. T004 can proceed independently of the catalog markup. T005–T008 share the UI module and can be landed in story order. Validate six slots and Charizard's weaknesses for the MVP, then validate search and details, Fairy's immunities, and two independent comparisons. T009 and T010 complete the integrated delivery.
