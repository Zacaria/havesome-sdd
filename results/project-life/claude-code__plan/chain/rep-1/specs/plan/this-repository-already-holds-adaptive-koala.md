# Ticket 9 — Per-harness quota limit setting + overridable warning (DRAFT, pending PO answers)

## Context
Ticket 8 added a hard 90 % weekly-quota wall on the New run page (`QUOTA_LIMIT = 90` in
`public/app.js:241`; `quotaCheck` → `updateQuota` disables **Start run**, `submitForm` re-checks
and aborts). The team wants the limit to be configurable per harness on a new Settings page, and
going over it should warn and require a confirmation instead of blocking.

## Current code (all front-end, vanilla JS SPA)
- `public/app.js`: `quotaCheck(used, estimate)` (uses constant), `updateQuota()` renders
  `#q-used/#q-after/#q-reset/#q-block/#q-warning` and calls `setStartEnabled(blocked)`;
  `submitForm()` reloads `/v1/quota` and returns early if blocked. Routing: `currentView()`,
  `route()`, `navigate()`, link interception whitelist at `app.js:834`.
- `public/index.html`: views `list-view`, `new-view`, `run-view`, `compare-view`; no nav header links.
- `server.mjs`: static + `/api` proxy to the runner; no own state.

## Proposed approach (to be confirmed)
1. **Settings storage** — TBD (runner API vs. localStorage vs. server.mjs JSON file).
2. **Settings page** `/settings`: new `settings-view` section, header link "Settings", one numeric
   input per harness (from `/v1/harnesses`), Save button, validation, success/error status.
3. **Quota logic**: `quotaCheck(used, estimate, limit)` takes the limit as a parameter;
   `limitFor(settings, harness)` with default 90.
4. **New run page**: `#q-block` becomes a warning (not error); Start run stays enabled; on submit
   when over the limit, require explicit confirmation (UX TBD), re-checked against fresh usage.
5. Routing: add `/settings` to `currentView`, `route`, click whitelist.

## Verification
Run `./start.sh` against the runner; set limits on Settings, reload to confirm persistence;
on New run pick an over-limit combo → warning shown, Start requires confirm, run is created;
under-limit → no confirm. Exercise exported pure functions in the browser console.
