# Tasks — Kanto Team Planner

## Phase 1 — Setup

- [X] T001 Create the executable launcher in start.sh and ignore runtime output in .gitignore.

## Phase 2 — Foundations

- [X] T002 Serve the frozen catalog, local artwork, and dashboard assets in server.mjs.
- [X] T003 Build the navigation shell and state loading in public/index.html and public/app.js.

## Phase 3 — Team planning

**Independent test** Add Charizard and Aerodactyl and verify two Rock weaknesses.

- [X] T004 [US1] Calculate dual-type weaknesses and counts in public/matchups.mjs.
- [X] T005 [US1] Build the six-slot roster and weakness panel in public/app.js.

## Phase 4 — Pokédex

**Independent test** Search for #025 and open the entry.

- [X] T006 [US2] Implement catalog filters, entry cards, and details in public/app.js.

## Phase 5 — Type guide

**Independent test** Inspect both directions of Ground matchups.

- [X] T007 [US3] Implement type selection and offense and defense views in public/app.js.

## Phase 6 — Comparison

**Independent test** Compare Bulbasaur and Charmander.

- [X] T008 [US4] Implement two selectors and aligned stat rows in public/app.js.

## Phase 7 — Polish and verification

- [X] T009 Style the responsive dashboard and its states in public/styles.css.
- [X] T010 Execute quickstart checks against /app/start.sh and the frozen API.

## Dependencies

Setup → Foundations → Team planning → Pokédex → Type guide → Comparison → Verification. Dashboard tasks share public/app.js and execute sequentially.
