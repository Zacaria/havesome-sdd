# Implementation Plan: Kanto Team Planner

**Branch**: `001-kanto-team-planner` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/001-kanto-team-planner/spec.md`

## Summary

A single-page web app (Pokédex, detail, type, compare, team, team analysis) served by a tiny dependency-free Node.js server on port 3000. The server proxies the frozen local PokéAPI (`http://localhost:8000`) and exposes a pre-aggregated, cached JSON bundle (151 Pokémon summaries + 18 type relations) so the browser can search/filter instantly and compute team analysis locally. Team state lives in `localStorage`; `/team?ids=…` share links replace it.

## Technical Context

**Language/Version**: JavaScript (ES2022), Node.js 22 (server), modern evergreen browsers (client, native ES modules)
**Primary Dependencies**: None (no npm registry available; Node built-ins only: `http`, `fs`, `fetch`, `node:test`)
**Storage**: Browser `localStorage` (team); server in-memory + on-disk JSON cache (`/app/.cache/`) of aggregated API data
**Testing**: `node --test` for pure logic (type effectiveness, team analysis, search, share-link parsing) and server HTTP smoke tests against the live local API
**Target Platform**: Linux server, browser clients; desktop 1280px and mobile 390px layouts
**Project Type**: Web application (static SPA + thin Node server/BFF)
**Performance Goals**: Pokédex list interactive < 2 s on first load; search/filter < 100 ms per keystroke; analysis recompute < 50 ms
**Constraints**: No internet at runtime — no CDNs, web fonts, or external images; all assets local or proxied from `localhost:8000`; port 3000 via `/app/start.sh`
**Scale/Scope**: 151 Pokémon, 18 types, 6 views, single user per browser

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is an unfilled template (no ratified principles). No gates to enforce; default good practices applied: simplicity (zero dependencies), testable pure logic modules, offline-first.
**Result**: PASS (pre- and post-design).

## Project Structure

### Documentation (this feature)

```text
specs/001-kanto-team-planner/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── server-http.md
│   └── ui-routes.md
└── tasks.md
```

### Source Code (repository root)

```text
/app
├── start.sh                 # starts server on PORT=3000
├── package.json             # "type": "module", scripts: start, test
├── server/
│   ├── index.js             # http server: static, SPA fallback, /data/*, /api proxy, /media proxy
│   └── data.js              # fetch + aggregate + cache PokéAPI data
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── favicon.svg
│   └── js/
│       ├── app.js           # router + shell (nav with team count)
│       ├── api.js           # client data access (bundle + per-Pokémon detail)
│       ├── store.js         # team state, localStorage, share links
│       ├── ui.js            # shared components (type badge, card, stat bars, html helper)
│       ├── lib/
│       │   ├── types.js     # type colours, effectiveness multiplier
│       │   ├── analysis.js  # team analysis: weak/resist counts, major threats, not covered
│       │   └── search.js    # pokédex search/filter, name formatting
│       └── views/
│           ├── pokedex.js  detail.js  type.js  compare.js  team.js  analysis.js  notfound.js
└── tests/
    ├── types.test.js  analysis.test.js  search.test.js  store.test.js  server.test.js
```

**Structure Decision**: Single project with `server/` (Node BFF) and `public/` (static SPA). Pure logic in `public/js/lib/` is environment-agnostic ES modules so the same code is unit-tested in Node.

## Complexity Tracking

No violations.
