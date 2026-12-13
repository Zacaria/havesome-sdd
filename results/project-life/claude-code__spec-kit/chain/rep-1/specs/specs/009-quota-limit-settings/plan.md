# Implementation Plan: Quota limit per harness, warn instead of block

**Branch**: `009-quota-limit-settings` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

## Summary

Replace Ticket 8's fixed 90 % block with a per-harness limit (whole number 1–100, default 95) kept in the browser's `localStorage` and edited on a new `/settings` page. The quota check (Ticket 8 formula) now compares projected usage with that limit; an `over` or `unknown` verdict no longer blocks: the New run page (and a refused Retry) shows the alert plus a "Start anyway" checkbox, and the submit button is enabled only once it is ticked. Because the limit lives in the browser, forms send it (`quota_limit`) with the confirmation (`start_anyway`); the server re-checks with the posted limit (95 when missing/invalid) and refuses an unconfirmed over-limit start with a 422 redisplay.

## Technical Context

**Language/Version**: JavaScript (ES modules), Node 24
**Primary Dependencies**: none (node:http, fetch)
**Storage**: browser `localStorage` (key `run-control.quota-limits`); server stays stateless
**Testing**: `node --test` (tests/*.test.js), in-process stub runner; pure modules tested with a fake storage
**Target Platform**: Linux server + evergreen browsers
**Project Type**: web app (server-rendered HTML + shared render modules)
**Performance Goals**: unchanged (Settings page = one catalogue call)
**Constraints**: offline, no dependencies; same check module on server and browser
**Scale/Scope**: one new shared module + page script, changes to quota/new-run/render/server

## Constitution Check

The constitution is the unfilled template: no gates. Following earlier tickets' conventions (shared pure modules, server-side enforcement, tests per story). PASS (pre and post design).

## Project Structure

### Documentation (this feature)

```text
specs/009-quota-limit-settings/
├── plan.md, research.md, data-model.md, quickstart.md
├── contracts/app-http.md
└── tasks.md
```

### Source Code

```text
public/settings.js        # NEW: limit parsing/validation, load/save from a Storage, settings form render
public/settings-page.js   # NEW: browser script of /settings (fill, validate, save)
public/quota.js           # limit parameter, DEFAULT_LIMIT_PCT = 95, new texts, confirm checkbox render
public/new-run.js         # quotaView(data, sel, limit) → needsConfirm; hidden quota_limit; checkbox
public/new-run-page.js    # read limits, recompute, gate "Start run" on the checkbox, send quota_limit
public/render.js          # renderRetry(view, {confirm}) → checkbox + data-harness on the form
public/run-page.js        # send quota_limit with Retry; gate Retry on the checkbox
public/style.css          # checkbox + settings form styles
server/index.js           # GET /settings; top-bar link; POST /runs/new and retry honour limit + start_anyway
tests/settings.test.js    # NEW
tests/quota.test.js, tests/new-run.test.js, tests/render.test.js, tests/server.test.js  # updated
README.md                 # Settings page, Ticket 9 behaviour
```

**Structure Decision**: same layout as earlier tickets; no new server dependency.

## Complexity Tracking

None.
