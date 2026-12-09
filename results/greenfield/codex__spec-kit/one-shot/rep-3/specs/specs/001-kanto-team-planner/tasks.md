# Tasks: Kanto Team Planner

## Setup

- [X] T001 Create the launcher and ignore rules in start.sh and .gitignore.

## Foundation

- [X] T002 Serve the application and normalize the snapshot in server.mjs using Pokémon.id, Pokémon.name, Pokémon.types, Pokémon.stats, Pokémon.abilities, Pokémon.height, Pokémon.weight, Pokémon.artwork, Type.name and Type.relations in data-model.md.

## User Story 1 - Plan a team

Independent check: add Charizard and Pikachu, verify Rock and Ground counts, remove Charizard, and reload.

- [X] T003 [US1] Calculate dual-type effectiveness and rank Exposure.count and Exposure.members in public/matchups.js using data-model.md.
- [X] T004 [US1] Build navigation, team slots and the team analysis with rules for Team.members in data-model.md in public/index.html and public/app.js.

## User Story 2 - Browse and inspect Pokémon

Independent check: search for 025, inspect Pikachu, and browse through Mew.

- [X] T005 [US2] Implement catalog search, type filtering and the stats dialog in public/app.js.

## User Story 3 - Explore type matchups

Independent check: select Fire and verify Grass as an offensive strength and Water as an incoming weakness.

- [X] T006 [US3] Render offensive and defensive effectiveness groups in public/app.js.

## User Story 4 - Compare two Pokémon

Independent check: compare Pikachu and Raichu and replace Raichu.

- [X] T007 [US4] Implement two selectors and aligned stat comparison in public/app.js.

## Polish

- [X] T008 Style responsive views in public/styles.css.
- [X] T009 Validate startup, local-data integration and primary journeys using specs/001-kanto-team-planner/quickstart.md.

## Dependencies

Setup and foundation precede team workflows. Catalog, types and compare share the app shell and data. Shared UI work is sequential. The launch script and matchup calculation can be reviewed independently. The team workflow defines the MVP.
