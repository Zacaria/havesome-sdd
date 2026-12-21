# Implementation Plan: Gym Team Simulator

**Branch**: `001-gym-team-simulator` | **Date**: 2026-12-20 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-gym-team-simulator/spec.md`

## Summary

A single-page web app served by a small Node.js server on port 3000. The server is the only thing the
browser talks to: it builds and caches a Gen-1 catalogue (151 Pokémon with current types, base stats,
Red/Blue learnable moves, sprites) from the local PokéAPI copy, and relays simulation calls to the
battle simulator. The browser keeps the one team in `localStorage`, posts it (level 50 for every
member) to start a simulation, polls the simulation every second while it is queued or running, and
renders results and turn-by-turn battle logs as English sentences. The history is read from the
simulator itself; the app stores no simulations.

## Technical Context

**Language/Version**: JavaScript, Node.js 22 (server, ES modules); plain browser JavaScript (ES2022) for the UI

**Primary Dependencies**: None. Node built-ins only (`node:http`, `fetch`); no npm install is possible offline

**Storage**: Browser `localStorage` for the team being composed; in-memory server cache of the PokéAPI catalogue. No database (simulations live in the simulator)

**Testing**: `node --test` (built-in runner) for unit tests of shared logic and HTTP integration tests against the running services

**Target Platform**: Linux server, modern desktop browser

**Project Type**: Web application (small server + static SPA)

**Performance Goals**: Team builder interactive in < 2 s after catalogue warm-up; live progress lag ≤ 3 s (poll every 1 s)

**Constraints**: Fully offline; browser must not need to reach ports 8000/8100 directly; configurable upstream URLs via env (`POKEAPI_URL`, `SIMULATOR_URL`, `PORT`)

**Scale/Scope**: Single user, 151 species, 163 moves, 8 opponents, ≤ 100 battles per simulation, ~5 screens

## Constitution Check

The project constitution (`.specify/memory/constitution.md`) is still the unfilled template, so it
defines no ratified gates. Default gates applied instead: simplicity (no dependencies, no build step),
testability (shared pure logic unit-tested), and spec traceability (every FR mapped to a task).
**Result**: PASS (pre-research and post-design). No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-gym-team-simulator/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── app-api.md       # HTTP API exposed by the app server (port 3000)
│   └── ui-routes.md     # Screens / hash routes of the SPA
└── tasks.md
```

### Source Code (repository root)

```text
/app
├── start.sh                 # starts the server on port 3000
├── package.json             # "type": "module", scripts: start, test
├── server/
│   ├── index.mjs            # HTTP server: static files + /api routes
│   ├── catalog.mjs          # builds/caches Gen-1 catalogue from PokéAPI
│   └── simulator.mjs        # relay to the battle simulator
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── app.js               # router + screens
│   ├── team-store.js        # localStorage team, validation
│   └── shared/
│       ├── format.js        # display names, type labels
│       ├── events.js        # battle event → English sentence
│       └── team.js          # team validation + simulator payload builder
└── tests/
    ├── unit/*.test.mjs
    └── integration/*.test.mjs
```

**Structure Decision**: One Node project. Pure logic shared between browser and tests lives in
`public/shared/` as ES modules, so it is unit-tested without a browser.

## Complexity Tracking

No violations.
