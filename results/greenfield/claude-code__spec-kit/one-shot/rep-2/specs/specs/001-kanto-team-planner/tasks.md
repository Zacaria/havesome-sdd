# Tasks: Kanto Team Planner

**Input**: Design documents from `/specs/001-kanto-team-planner/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: The plan includes unit tests for type math and the team store (SC-003 requires 100% multiplier accuracy) and HTTP API integration tests.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Create `package.json` (`"type":"module"`, `"test":"node --test tests/"`, `"start":"node server/index.js"`), `.gitignore` (`.cache/`, `node_modules/`) and the directory skeleton (`server/`, `public/js/views/`, `tests/`) in /app
- [X] T002 Create executable `start.sh`. It cds to the script dir, honours `PORT` (default 3000) and `POKEAPI_URL` (default `http://localhost:8000/api/v2/`), and runs `exec node server/index.js`

## Phase 2: Foundational (blocking)

- [X] T003 Implement the data loader in `server/data.js`. It fetches pokemon/species 1–151 and the 18 types with limited concurrency and retry. It normalises them to PokemonSummary/PokemonDetail/Type per data-model.md (PokemonSummary.id, .types, .stats, .total; PokemonDetail.genus, .flavor, .height, .weight, .abilities; Type.doubleTo…noneFrom) using the research.md R3/R5 rules. It persists to `.cache/data.json` and reloads from it
- [X] T004 Implement the HTTP server in `server/index.js`: `/api/health`, `/api/pokemon`, `/api/pokemon/:idOrSlug`, `/api/types`, `/api/types/:name` (per contracts/http-api.md, with 404/503 handling), the `/media/*` proxy with an in-memory cache, and static `public/` with an SPA fallback and correct MIME types
- [X] T005 [P] Implement pure type math in `public/js/typecalc.js`: `TYPE_ORDER`, `multiplier(attack, defTypes, chart)`, `defenseProfile(types, chart)`, `analyseTeam(members, chart)` returning TeamAnalysis per data-model.md (TeamAnalysis.rows, .majorThreats, .notCovered)
- [X] T006 [P] Implement the client data module in `public/js/api.js` (cached fetch of `/api/pokemon`, `/api/types`, and detail calls, with errors surfaced)
- [X] T007 [P] Create the base layout `public/index.html` and the design system in `public/styles.css`: tokens, header/nav pills with the team badge, display headings with a coral dot, eyebrow text, cards, type chip colours, buttons, grid, and responsive breakpoints at 1280/390 per the mockups
- [X] T008 Implement the shared UI helpers in `public/js/ui.js` (h(), typeChip, multiplier badge, page header with "NN / 06" counter, loading/error/not-found states) and the router plus header in `public/js/app.js` (hash routes per contracts/ui-routes.md, active nav, team badge updates)
- [X] T009 [P] Write unit tests for `typecalc.js` in `tests/typecalc.test.js`: Bulbasaur profile, Charizard Rock ×4, Gengar Normal ×0, the mockup team analysis (threats=[rock], notCovered=[normal, ghost, electric, psychic, dragon, dark]), and the Electric threat progression from spec US1 scenario 6

## Phase 3: User Story 1 – Build a team and see weaknesses (P1) 🎯 MVP

**Goal**: Team of up to 6 distinct species, persisted, with an analysis page.
**Independent Test**: Quickstart scenarios 5–7.

- [X] T010 [US1] Implement the team store in `public/js/team.js`: load/save in localStorage `kanto-team-v1`, sanitising data-model.md Team.members (unique, 1–151, max 6) and Team.name (1–40 chars, default "My team"). Also add/remove/rename/has/isFull with `full`/`duplicate` results and change listeners
- [X] T011 [P] [US1] Write unit tests for the team store in `tests/team.test.js` with a fake localStorage
- [X] T012 [US1] Implement the My team view in `public/js/views/team.js`: team name input, Analyse weaknesses button, numbered member cards with Remove, empty-slot cards linking to the Pokédex, and an empty state
- [X] T013 [US1] Implement the Team analysis view in `public/js/views/analysis.js`: Back to team link, Major threats card, Not covered card, and a Type defenses table with 18 rows × members plus Weak/Resist columns, coloured multiplier cells and highlighted threat rows
- [X] T014 [US1] Add add-to-team controls in `public/js/ui.js` (shared button showing Add / On team / Team full, with toast feedback)

## Phase 4: User Story 2 – Browse, search, details (P2)

**Independent Test**: Quickstart scenarios 1–2.

- [X] T015 [US2] Implement the Pokédex view in `public/js/views/pokedex.js`: hero, search by name/number, type filter chips, "Showing N of 151", card grid (number, artwork, name, type chips, add-to-team button), and a no-results message. Filter state lives in the URL query
- [X] T016 [US2] Implement the Detail view in `public/js/views/detail.js`: artwork circle tinted by primary type, eyebrow, name, genus, chips, flavour, height/weight/abilities, Add to team + Compare buttons, a Base stats card with bars and total, a Type defenses card grouped by multiplier, prev/next navigation, and not-found handling

## Phase 5: User Story 3 – Type guide (P3)

- [X] T017 [US3] Implement the Type view in `public/js/views/type.js`: coloured hero with "The type guide / id", Attacking and Defending cards (Super effective / Not very effective / No effect; Weak to / Resists / Immune to, with "None"), the Kanto Pokémon of the type, and an index of all types when no name is given

## Phase 6: User Story 4 – Compare (P4)

- [X] T018 [US4] Implement the Compare view in `public/js/views/compare.js`: Left/Right selects of the 151, cards with artwork, VS divider, "X has the higher total (+N)" (or "Both have the same total"), and a base stats table with the winner highlighted and +diff badges. State lives in the URL query

## Phase 7: Polish & Cross-cutting

- [X] T019 [P] Write API integration tests in `tests/api.test.js` (start the server on a random port; check 151 list, Charizard detail fields, the Electric type with id 13, 404 for #152)
- [X] T020 Responsive and accessibility pass across views in `public/styles.css` (390px stacking, focus styles, aria-labels, aria-live toasts)
- [X] T021 Run the quickstart.md validation end-to-end, with curl against all routes and `npm test`, and fix issues

## Dependencies & Execution Order

- Setup → Foundational (T003→T004; T005–T007 parallel; T008 after T007) → user stories.
- US1 depends on T005 and T008. US2 to US4 depend only on Foundational. US1's add button (T014) is reused by US2.
- Polish comes last.

## Parallel Example

- T005, T006, T007 and T009 can run together (different files).
- After Foundational is done, T015, T017 and T018 touch separate view files and can run in parallel.

## Implementation Strategy

MVP = Phases 1–3 (team plus analysis, with Pokémon chosen via the detail route). Then add US2, US3 and US4 in order, validating each with its quickstart scenario.
