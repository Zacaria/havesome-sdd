# Implementation Plan: Kanto Team Planner

**Branch**: `001-kanto-team-planner` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-kanto-team-planner/spec.md`

## Summary

A single-page web app (Pokédex, Pokémon detail, type guide, compare, team, team analysis) that follows the PO mockups in `po-files/`. A zero-dependency Node.js server on port 3000 serves the static front end. It builds a compact "Kanto dataset" from the local PokéAPI (`http://localhost:8000/api/v2/`), covering 151 Pokémon, their species and 18 types, using modern typing only. It also proxies artwork from the local `/media/` path, so the browser never needs the internet or direct access to port 8000. All type-effectiveness logic lives in a pure ES module shared by the browser and the unit tests. The team is stored in `localStorage`.

## Technical Context

**Language/Version**: JavaScript (ES2022). Node.js 22 on the server; ES modules in modern browsers.

**Primary Dependencies**: None. Only the Node standard library (`http`, `fs`, `fetch`) is used, because there is no npm registry access (see research R1).

**Storage**: Browser `localStorage` (key `kanto-team-v1`) for the team. Server: in-memory dataset cache plus a JSON file cache at `data/kanto.json`.

**Testing**: `node --test` for unit tests (type math, team rules, dataset normalisation) and integration tests (server endpoints against the local PokéAPI).

**Target Platform**: Linux server; evergreen desktop and mobile browsers (390 px–1280 px+).

**Project Type**: Web application (a static SPA plus a small Node server/BFF).

**Performance Goals**: Search filtering in under 50 ms on the client. Route changes in under 1 s after the first load. The dataset (about 150 KB gzipped or less) is downloaded once.

**Constraints**: Offline: no external hosts, fonts or CDNs. Port 3000. Started by `/app/start.sh`.

**Scale/Scope**: 151 Pokémon, 18 types, 6 screens, single user per browser.

## Constitution Check

`.specify/memory/constitution.md` is still the unfilled template, so no ratified principles apply. Default gates adopted: keep it simple (no dependencies, one server file plus a static front end), test the core logic, and stay offline-safe. **PASS** (pre- and post-design).

## Project Structure

### Documentation (this feature)

```text
specs/001-kanto-team-planner/
├── plan.md  research.md  data-model.md  quickstart.md
├── contracts/http-api.md  contracts/ui-routes.md
└── tasks.md
```

### Source Code (repository root)

```text
start.sh                 # starts server on :3000
package.json             # "type":"module", scripts: start, test
server/
├── index.js             # http server: static, /api/*, /media/* proxy, SPA fallback
├── dataset.js           # builds normalised Kanto dataset from PokéAPI (+ file cache)
└── format.js            # name/stat/ability formatting helpers (pure)
public/
├── index.html
├── css/styles.css       # mockup design system (tokens, type colours, layout)
└── js/
    ├── app.js           # router + shell (header/nav with team count)
    ├── data.js          # client data store (fetch /api/dataset once)
    ├── typechart.js     # pure: multipliers, defenses, threats, coverage (shared w/ tests)
    ├── team.js          # pure team rules + localStorage persistence
    ├── ui.js            # small DOM helpers (h(), typeChip, artwork)
    └── views/ pokedex.js detail.js type.js compare.js team.js analysis.js notfound.js
tests/
├── unit/ typechart.test.js team.test.js format.test.js
└── integration/ server.test.js
```

**Structure Decision**: one Node project with `server/` (BFF), `public/` (SPA) and `tests/`. `public/js/typechart.js` and `public/js/team.js` are imported directly by the Node tests.

## Complexity Tracking

No violations.
