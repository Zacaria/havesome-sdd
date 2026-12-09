---
description: "Task list for Kanto Team Planner"
---

# Tasks: Kanto Team Planner

**Input**: Design documents from `specs/001-kanto-team-planner/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Included for pure logic and server (SC-004 requires analysis results to match a hand-computed reference).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Create `package.json` ("type": "module", scripts `start`, `test` = `node --test tests/`) and `.gitignore` (`.cache/`, `node_modules/`) in /app
- [X] T002 Create `start.sh` (executable; `cd "$(dirname "$0")"; PORT=${PORT:-3000} exec node server/index.js`) in /app/start.sh

## Phase 2: Foundational (blocking)

- [X] T003 Implement data aggregation + cache in `server/data.js`: build bundle (PokemonSummary ×151 incl. `data-model.md` PokemonSummary.id/types/name from species English names, TypeInfo ×18) and `getDetail(id)` (PokemonDetail fields per data-model.md), with in-memory + `.cache/bundle.json` caching and limited-concurrency fetches
- [X] T004 Implement HTTP server in `server/index.js` per `contracts/server-http.md` (static files, `/data/bundle.json`, `/data/pokemon/:id`, `/media/*` + `/api/v2/*` proxy, SPA fallback, 404/502 JSON errors)
- [X] T005 [P] Implement `public/js/lib/types.js`: canonical type order, type colours, `multiplier(attackType, defenderTypes, typesByName)` (research R4)
- [X] T006 [P] Write `tests/types.test.js` (Ground→Flying 0, Rock→Charizard 4, Electric→Gyarados 4, Grass→Venusaur ¼)
- [X] T007 Create app shell: `public/index.html`, `public/styles.css` (mockup design tokens, responsive 1280/390), `public/favicon.svg`
- [X] T008 Implement `public/js/api.js` (load/memoise bundle, fetch detail) and `public/js/ui.js` (html escape helper, type badge linking `/type/:name`, artwork img with fallback, page header with counter)
- [X] T009 Implement router + nav (Pokédex / Compare / Team n/6, active pill), link interception, loading/error (retry) states in `public/js/app.js`; `public/js/views/notfound.js`
- [X] T010 Implement team store in `public/js/store.js` per data-model.md Team.name / Team.ids (add → `full`/`duplicate` refusals, remove, rename, replace via sanitised ids, localStorage, subscribe, `shareUrl()`, `parseIds()`)
- [X] T011 [P] Write `tests/store.test.js` (limit 6, duplicates refused, parseIds sanitising invalid/dup/out-of-range/>6)

## Phase 3: User Story 1 — Build a team and see its weaknesses (P1) 🎯 MVP

**Goal**: Team of ≤6 distinct Pokémon with Major threats, Not covered, and Type defenses table.
**Independent test**: open `/team?ids=6,130,25,3,65,143` → 6 slots; analysis shows Major threats = Rock; Not covered = Normal, Ghost, Electric, Psychic, Dragon, Dark.

- [X] T012 [P] [US1] Implement `public/js/lib/analysis.js` per data-model.md TeamAnalysis.rows / majorThreats / notCovered
- [X] T013 [P] [US1] Write `tests/analysis.test.js` with the mockup team reference + empty team + "No major threats" case
- [X] T014 [US1] Implement `public/js/views/team.js`: team name input, Analyse weaknesses button, 6 slots (filled cards with remove; empty slots linking to Pokédex), empty state, share-link copy field, handles `?ids=` replacement then `replaceState('/team')`
- [X] T015 [US1] Implement `public/js/views/analysis.js` (`/team/analysis`): Major threats panel / "No major threats.", Not covered panel / "Every type covered.", Type defenses table (blank for 1×, red >1×, green <1×, Weak/Resist columns), mobile-scrollable table
- [X] T016 [US1] Toast/message component for refused adds (full, duplicate) in `public/js/ui.js`

## Phase 4: User Story 2 — Browse and search the Pokédex (P2)

**Independent test**: `/` → "Showing 151 of 151"; "char" → 3; Ghost filter → 3; "025" → Pikachu.

- [X] T017 [P] [US2] Implement `public/js/lib/search.js` (`filterPokemon(list, query, type)`: name substring case-insensitive, number with/without leading zeros, `#` prefix, trim) and `formatNumber`
- [X] T018 [P] [US2] Write `tests/search.test.js`
- [X] T019 [US2] Implement `public/js/views/pokedex.js`: header, search input, type filter chips (toggle), Browse types row, result count, card grid with add-to-team button and in-team state, empty "No Pokémon found"; keep query/filter in URL (`?q=&type=`)

## Phase 5: User Story 3 — Pokémon details (P2)

**Independent test**: `/pokemon/6` shows Charizard details matching quickstart.

- [X] T020 [US3] Implement `public/js/views/detail.js`: back link, artwork circle, kicker, name, genus, types, description, height/weight/abilities (hidden marked), Add to team / Compare buttons, Base stats card (bars scaled to 255, total), Type defenses card (4×,2×,½×,¼×,0× groups), prev/next navigation, not-found for invalid ids

## Phase 6: User Story 4 — Type explorer (P3)

**Independent test**: `/type/electric` matches spec US4.

- [X] T021 [US4] Implement `public/js/views/type.js`: hero in type colour with "THE TYPE GUIDE / NN", Attacking card (super effective / not very effective / no effect, "None"), Defending card (weak / resists / immune), Pokémon of this type grid; unknown type → not found

## Phase 7: User Story 5 — Compare (P3)

**Independent test**: `/compare?a=25&b=26` → "Raichu has the higher total (+165)".

- [X] T022 [US5] Implement `public/js/views/compare.js`: two selects (151 options), VS badge, artwork + name + types, headline (higher total / equal totals), stat table with higher value highlighted and +diff chip, totals row, defensive weaknesses per side; state in URL query

## Phase 8: Polish

- [X] T023 [P] Write `tests/server.test.js` (bundle has 151 + 18 entries, detail 6 fields, 404 for 152, SPA fallback returns HTML)
- [X] T024 Responsive pass against mockups at 390px and 1280px; accessibility (labels, focus styles, alt text)
- [X] T025 Run quickstart.md validation end-to-end with `./start.sh`

## Dependencies

Setup → Foundational → US1 (MVP) → US2 → US3 → US4 → US5 → Polish. US2–US5 depend only on Foundational and can be built in any order; US1 adds Pokémon via share link or Pokédex once US2 exists.

## Parallel examples

- Foundational: T005, T006, T011 in parallel with T003/T004.
- US1: T012 and T013 together; US2: T017 and T018 together.

## Implementation strategy

MVP = Phases 1–3 (team + analysis via share link). Then add Pokédex/detail for natural team building, then type explorer and compare.
