# Implementation Plan: Gym Battle Team Tester

**Branch**: `001-gym-battle-simulator` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-gym-battle-simulator/spec.md`

## Summary

A single-page web app served on port 3000 by a small dependency-free Node.js server. The server
(1) builds and caches a catalog of the 151 Pokémon and their Red/Blue moves from the local PokéAPI,
(2) proxies the battle simulator and Pokémon pictures so the browser talks to one origin, and
(3) serves the static front end. The front end (vanilla ES modules) has four screens: team builder,
simulation live/results view, battle turn viewer (Previous/Next) and history. Live progress comes
from polling the simulator through the proxy; the simulator is the only store of simulations.

## Technical Context

**Language/Version**: JavaScript, Node.js 22 (installed) on the server; ES2022 modules in the browser
**Primary Dependencies**: none (Node built-ins `http`, `fs`, global `fetch`); no npm registry is reachable offline
**Storage**: none server-side (catalog in memory; simulations live in the simulator); browser `localStorage` for the team draft
**Testing**: `node --test` (built-in runner) for unit tests of shared modules and an integration test against the running server + stand-ins
**Target Platform**: Linux host, modern desktop browser
**Project Type**: web application (thin server + static SPA)
**Performance Goals**: catalog ready < 5 s after first request (~320 local fetches); live view reflects a new battle within ≤ 2 s (1 s polling)
**Constraints**: fully offline; upstream URLs configurable (`POKEAPI_URL`, `SIMULATOR_URL`, `PORT`); must tolerate sped-up/advanced simulator clock (state always read from simulator)
**Scale/Scope**: single trainer; 151 Pokémon, 163 moves, ≤ 100 battles per simulation

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is still the unratified template: no project principles are defined,
so there are no gates to violate. The plan follows generic defaults instead: simplicity (no deps,
one process), testable pure modules, clear error handling. **Result: PASS (pre- and post-design).**

## Project Structure

### Documentation (this feature)

```text
specs/001-gym-battle-simulator/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── app-api.md       # HTTP endpoints served by the app on :3000
│   └── ui.md            # routes, screens and UI rules
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
start.sh                 # starts the server on port 3000
package.json             # "type": "module", scripts: start, test
server/
├── index.js             # HTTP server: static files, /api routes, proxies
├── config.js            # PORT, POKEAPI_URL, SIMULATOR_URL
├── catalog.js           # builds + caches Pokémon/move catalog from PokéAPI
└── proxy.js             # pass-through to simulator and sprite media
public/
├── index.html
├── styles.css
└── js/
    ├── app.js           # hash router, screen mounting
    ├── api.js           # fetch wrappers for /api/*
    ├── lib/             # pure, unit-tested modules (shared with node tests)
    │   ├── team.js      # team model, validation, payload builder
    │   ├── events.js    # battle event → readable line
    │   ├── format.js    # names, types, stats helpers
    │   └── results.js   # tallies, win rate, KO totals
    └── views/
        ├── builder.js
        ├── simulation.js
        ├── battle.js
        └── history.js
tests/
├── unit/                # node --test on public/js/lib + server/catalog transforms
└── integration/         # against running app + stand-ins
```

**Structure Decision**: single repository, thin server in `server/`, static front end in `public/`.
Pure logic lives in `public/js/lib` so the browser and `node --test` share it.

## Complexity Tracking

No violations to justify.
