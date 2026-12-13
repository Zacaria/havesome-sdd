# Implementation Plan: Start a run (Run control — Ticket 2)

**Branch**: `002-start-run` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/002-start-run/spec.md`

## Summary

Add a "New run" link on the runs list leading to `GET /runs/new`, a server-rendered form (label + case / harness / approach / model selects, by name, defaults = first entries of the runner's lists, deprecated models never offered). The form posts (`application/x-www-form-urlencoded`, plain HTML form — works without JS) to `POST /runs/new`; the server forwards to the runner's `POST /v1/runs`. On `201` it answers `303 → /` (new run is first row). On a runner `4xx` it re-renders the form with the entered values and the runner's `message` as is in a `role="alert"` box. If the runner can't be reached, same re-render with an "unavailable" message. A small browser script (`public/new-run.js`) rebuilds the model choices when the harness changes and disables the button after the first submit (no double runs).

## Technical Context

**Language/Version**: JavaScript (ES modules), Node.js 24; plain browser JS
**Primary Dependencies**: none (Node built-ins, global `fetch`); offline
**Storage**: N/A (runner is the source of truth)
**Testing**: `node --test` — unit tests for form rendering/option logic, server integration tests against the in-process stub runner (extended with `/v1/approaches` and `POST /v1/runs`); manual check against the fake runner in `/opt/runner`
**Target Platform**: Linux, modern browser
**Project Type**: web app (small server + static client)
**Performance Goals**: form ready < 2 s; new run in list immediately after redirect
**Constraints**: offline, port 3000, `RUNNER_URL`; no framework/build step
**Scale/Scope**: one new page, one new POST route

## Constitution Check

Constitution is still the unfilled template — no gates. Self-imposed principles carried over from ticket 1: keep it simple (no framework), test pure logic and HTTP routes, names never ids (G3). Post-design re-check: no violations.

## Project Structure

### Documentation (this feature)

```text
specs/002-start-run/
├── plan.md  research.md  data-model.md  quickstart.md  tasks.md
├── checklists/requirements.md
└── contracts/
    ├── app-http.md          # new/changed Run control routes
    └── runner-consumed.md   # runner routes added in this ticket
```

### Source Code (repository root)

```text
server/
├── index.js        # + GET/POST /runs/new, "New run" link on /, POST allowed
└── runner.js       # + fetchCatalogue(), createRun() (RunnerUnavailable / RunnerRefused)
public/
├── new-run.js      # NEW shared: modelsFor(), defaultSelection(), renderNewRunForm()
├── new-run-page.js # NEW browser: harness→model options, single submit
└── style.css       # + form, button styles
tests/
├── new-run.test.js # NEW unit tests of the form module
└── server.test.js  # + /runs/new GET/POST against stub runner
```

**Structure Decision**: same single project; the form markup lives in a shared module (`public/new-run.js`) so the browser script reuses `modelsFor()` for the harness → model filter.

## Complexity Tracking

None.
