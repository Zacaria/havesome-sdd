# Implementation Plan: Run cost in dollars and weekly spend (Ticket 10)

**Branch**: `010-run-cost-dollars` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/010-run-cost-dollars/spec.md`

## Summary

Price each run from its result's token counts (input, output, cached) × its model's catalogue prices, show it as a "Cost" column on the runs list (after Status) and a "Cost" field on the run page (after Created), and show "Spent this week: $X.XX" above the runs table — the sum of the cent-rounded costs of runs created in the runner's quota window (`GET /v1/quota` `window`). Pure functions in a new shared module `public/cost.js` (server render + browser refresh); the runner client adds `cost_usd` to RunRow/RunView and a soft quota-window fetch for the list.

## Technical Context

**Language/Version**: JavaScript (ES modules), Node 24
**Primary Dependencies**: none (node:http, fetch, node:test)
**Storage**: none (all data from the runner)
**Testing**: `npm test` (node --test), stub runner in `tests/server.test.js`
**Target Platform**: Node server + evergreen browsers
**Project Type**: web app (server-rendered pages + shared render modules)
**Performance Goals**: list refresh every 2 s unchanged; one extra runner call (`/v1/quota`) per list fetch
**Constraints**: offline, no dependencies; same rendering code on server and browser
**Scale/Scope**: tens–hundreds of runs

## Constitution Check

`.specify/memory/constitution.md` is the unfilled template: no ratified principles, so no gates. Project conventions followed: shared render modules in `public/`, runner refusals/unavailability handled as before, README updated, tests for every new behaviour.

Post-design re-check: still no violations.

## Project Structure

### Documentation (this feature)

```text
specs/010-run-cost-dollars/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── app-http.md
│   └── runner-consumed.md
└── tasks.md
```

### Source Code (repository root)

```text
public/
├── cost.js          # NEW: runCost, weeklySpend, renderSpend (shared)
├── render.js        # COLUMNS + row cell "Cost"; RUN_FIELDS "Cost" after Created
├── app.js           # refresh also updates #spend
server/
├── runner.js        # rows/views carry cost_usd; fetchRunList → { runs, spent_week_usd }
├── index.js         # list page renders #spend; /api/runs adds spent_week_usd
tests/
├── cost.test.js     # NEW
├── render.test.js / server.test.js  # extended
README.md
```

**Structure Decision**: existing single web app layout; no new directories.

## Complexity Tracking

None.
