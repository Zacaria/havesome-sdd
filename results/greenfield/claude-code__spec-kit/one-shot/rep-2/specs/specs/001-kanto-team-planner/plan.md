# Implementation Plan: Kanto Team Planner

**Branch**: `001-kanto-team-planner` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-kanto-team-planner/spec.md`

## Summary

This is a single-page web app for planning a Kanto team. It covers the Pokédex (list, search and filter), Pokémon detail, type guide, compare, My team, and team analysis with Major threats and Not covered types. A small dependency-free Node.js server on port 3000 serves the static front end. It also exposes a compact JSON API built from the local PokéAPI (`http://localhost:8000/api/v2/`), and proxies artwork images, so the browser only ever talks to port 3000. All type math is pure, unit-tested functions shared by the server and the browser. The visual design follows the PO mockups in `/app/po-files/`.

## Technical Context

**Language/Version**: JavaScript (ES2022 modules). Node.js 22 on the server, and evergreen browsers.

**Primary Dependencies**: None. The app uses only the Node standard library (`http`, `fs`, `fetch`) and vanilla DOM. There is no network access to install packages.

**Storage**: The team (name plus species ids) is stored in the browser's `localStorage`. Server-side data is kept in an in-memory cache, warmed from PokéAPI, with an optional disk cache at `/app/.cache/data.json`.

**Testing**: `node --test`, with unit tests for the type logic and integration tests for the HTTP API against the live local PokéAPI.

**Target Platform**: A Linux server running `/app/start.sh` on port 3000. Clients are desktop browsers (1280px) and mobile browsers (390px).

**Project Type**: Web application, with a small server and a static SPA.

**Performance Goals**: The first page is interactive in under 2 s after warm-up. Search filtering is under 50 ms, because it runs client-side over 151 items.

**Constraints**: Fully offline apart from the local PokéAPI. No CDN fonts or scripts. Images are served via the `/media/*` proxy.

**Scale/Scope**: 151 Pokémon, 18 types, 6 views, one user.

## Constitution Check

The constitution (`.specify/memory/constitution.md`) is the unfilled template, so it has no ratified principles and there are no gates to evaluate. These defaults apply: simplicity (no dependencies), tested core logic, and offline-first. **PASS** both before research and after design.

## Project Structure

### Documentation (this feature)

```text
specs/001-kanto-team-planner/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/http-api.md
├── contracts/ui-routes.md
└── tasks.md
```

### Source Code (repository root)

```text
start.sh                 # starts server on :3000
package.json             # "type": "module", test script
server/
├── index.js             # HTTP server: static files, /api/*, /media/* proxy
└── data.js              # loads + normalizes PokéAPI data, caching
public/
├── index.html
├── styles.css
└── js/
    ├── app.js           # router + header/nav
    ├── api.js           # client data access (fetch /api/*)
    ├── team.js          # team store (localStorage, validation)
    ├── typecalc.js      # pure type math (shared with tests)
    ├── ui.js            # shared components (type chips, cards, stat bars)
    └── views/
        ├── pokedex.js
        ├── detail.js
        ├── type.js
        ├── compare.js
        ├── team.js
        └── analysis.js
tests/
├── typecalc.test.js
├── team.test.js
└── api.test.js
```

**Structure Decision**: The project has a single repository with `server/` (Node) and `public/` (static SPA). `public/js/typecalc.js` is an ES module imported by both the browser and the Node tests.

## Complexity Tracking

No violations.
