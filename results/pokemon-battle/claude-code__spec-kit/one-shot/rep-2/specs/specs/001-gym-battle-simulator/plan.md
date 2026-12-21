# Implementation Plan: Gym Battle Team Tester

**Branch**: `001-gym-battle-simulator` | **Date**: 2026-12-20 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-gym-battle-simulator/spec.md`

## Summary

A single-page web app on port 3000 where a trainer composes a team (1–6 of the 151 Kanto Pokémon, level 50, 1–4 learnable moves each), picks a gym leader and a battle count (1–100, default 20), launches a simulation on the offline battle simulator, follows it live (polling), and reads results and turn-by-turn logs. History comes straight from the simulator (no app-side storage). A small zero-dependency Node.js server serves the static front-end and a thin backend-for-frontend (BFF) API: it caches the PokéAPI catalog, builds simulator members from the reference data (so types/stats/moves always match PokéAPI), and proxies simulations, battles, opponents and sprites.

## Technical Context

**Language/Version**: JavaScript (ES2022 modules), Node.js 22 (installed at `/usr/bin/node`)

**Primary Dependencies**: None — Node standard library only (`node:http`, `fetch`); no npm registry is reachable. Front-end is vanilla JS + CSS, no build step.

**Storage**: None server-side (simulator is the system of record, per clarification). Browser `localStorage` holds the team draft only (FR-014).

**Testing**: `node --test` for unit/contract tests (catalog building, member building, log formatting, BFF routes against the live stand-ins); Playwright from `/opt/e2e` (`NODE_PATH=/opt/e2e/node_modules`, `PLAYWRIGHT_BROWSERS_PATH=/opt/e2e/ms-playwright`) for end-to-end tests.

**Target Platform**: Linux server, modern desktop browser (Chromium).

**Project Type**: Web application (static SPA + BFF in one Node process).

**Performance Goals**: Status changes visible ≤2 s after they happen (poll every 1 s while queued/running); catalog loads once and is cached in memory.

**Constraints**: Fully offline; upstream URLs configurable via `POKEAPI_URL` (default `http://localhost:8000/api/v2/`) and `SIMULATOR_URL` (default `http://localhost:8100`); `PORT` default 3000; must not assume simulator timing (speed may be 0, 1, 10 or clock advanced).

**Scale/Scope**: Single user; 151 Pokémon, 163 moves, 8 gym leaders; ~6 screens.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The project constitution (`.specify/memory/constitution.md`) is still the unfilled template: no ratified principles, so no gates apply. Self-imposed guardrails used instead: simplicity (no dependencies, one process), data fidelity (members built server-side from PokéAPI), testability (unit + e2e). **Status: PASS** (pre- and post-design).

## Project Structure

### Documentation (this feature)

```text
specs/001-gym-battle-simulator/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── bff-api.md
│   └── ui-routes.md
└── tasks.md
```

### Source Code (repository root)

```text
start.sh                 # starts the app on port 3000
package.json             # "type": "module", scripts: start, test, test:e2e
server/
├── index.js             # HTTP server: static files + /api routes
├── config.js            # env-driven URLs and port
├── catalog.js           # loads & caches 151 Pokémon + moves from PokéAPI
├── members.js           # builds/validates simulator members from catalog
├── simulator.js         # simulator client (opponents, simulations, battles, cancel)
└── http.js              # JSON helpers, upstream error mapping
public/
├── index.html
├── styles.css
└── js/
    ├── app.js           # hash router + layout
    ├── api.js           # fetch wrappers for /api
    ├── store.js         # team draft (localStorage)
    ├── format.js        # names, type colours, event → sentence
    └── views/
        ├── builder.js   # team composer + launch form
        ├── simulation.js# live status, results, battle list
        ├── battle.js    # turn-by-turn log
        └── history.js   # past simulations
tests/
├── unit/                # node --test
└── e2e/                 # Playwright
```

**Structure Decision**: Single Node project with `server/` (BFF) and `public/` (static SPA). One process keeps `start.sh` trivial and avoids CORS/offline concerns; the browser only talks to port 3000.

## Complexity Tracking

No violations.
