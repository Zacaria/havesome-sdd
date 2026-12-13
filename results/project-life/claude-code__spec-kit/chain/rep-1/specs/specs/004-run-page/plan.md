# Implementation Plan: A page per run (Run control — Ticket 4)

**Branch**: `004-run-page` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/004-run-page/spec.md`

## Summary

Add a server-rendered page per run at `/runs/<id>` (title/heading = label; captions Run, Case, Harness, Approach, Model, Status, Created), refreshed live from a new `/api/runs/<id>` JSON route, like the list. In the list, the id and label cells become links to that page. After a successful start, `POST /runs/new` redirects (303) to the new run's page instead of `/`.

## Technical Context

**Language/Version**: JavaScript (ES modules), Node.js 24; plain browser JS
**Primary Dependencies**: none (Node built-ins); offline
**Storage**: N/A (runner is the source of truth: `GET /v1/runs/{id}`, 404 when unknown)
**Testing**: `node --test` — render tests (list links, run details), server tests against the stub runner (run page, not found, runner down, API route, redirect after start)
**Target Platform**: Linux, modern browser
**Project Type**: web app (small server + static client)
**Performance Goals**: status change visible within ~3 s (poll period shared with the list)
**Constraints**: offline, no framework/build step; page must render without JS
**Scale/Scope**: one new page, one JSON route, one browser script, list link change, redirect change

## Constitution Check

The constitution is an unfilled template: no ratified principles, no gates. Following the conventions of tickets 1–3 (no dependencies, shared render modules used by server and browser, escaped output, tests for exact PO wording). PASS (pre- and post-design).

## Project Structure

### Documentation (this feature)

```text
specs/004-run-page/
├── plan.md, research.md, data-model.md, quickstart.md
├── contracts/app-http.md, contracts/runner-consumed.md
└── checklists/requirements.md
```

### Source Code (repository root)

```text
server/runner.js        # + fetchRunView(runnerUrl, id) → RunView | null (404), RunnerUnavailable otherwise
server/index.js         # + GET /runs/<id>, GET /api/runs/<id>; POST /runs/new → 303 /runs/<new id>
public/render.js        # + runPath(id), RUN_FIELDS, renderRunDetails(view); list id/label cells become links
public/run-page.js      # NEW: polls /api/runs/<id>, updates title/heading/details and banner
public/style.css        # details list layout, link style in table
tests/render.test.js, tests/server.test.js  # extended
README.md               # pages line
```

**Structure Decision**: keep the existing single-project layout; one new browser script.

## Complexity Tracking

None.
