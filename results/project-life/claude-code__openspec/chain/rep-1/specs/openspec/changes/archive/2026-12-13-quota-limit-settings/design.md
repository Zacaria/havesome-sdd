# Design

## Context

The quota guard lives in `public/new-run-view.js` (`QUOTA_LIMIT = 90`, `projectQuota`, `quotaBlockMessage`). `public/new-run.js` turns a non-empty message into `blocked`, which disables "Start run", and `public/run.js` reuses the same functions for Retry. The runner (`/opt/runner/API.md`) has no settings endpoint and leaves quota rules to the client. `server.mjs` is a static server plus an `/api` proxy with no storage of its own.

## Goals / Non-Goals

**Goals:**
- Per-harness limits stored in the browser, read by both the New run and run pages.
- Keep the projection logic pure and unit-testable, as it is today.

**Non-Goals:**
- Sharing limits between browsers or users, or storing them on the server.
- Showing the limit in the "Weekly quota" usage lines.

## Decisions

- **Storage: `localStorage` key `run-control.quota-limits`** holding a JSON object `{ "<harness id>": <number> }`. A pure module `public/settings-view.js` holds:
  - `DEFAULT_QUOTA_LIMIT = 95`
  - `parseLimits(raw)`, which turns bad JSON or bad entries into an empty object
  - `limitFor(limits, harnessId)`, which returns the saved valid number or 95
  - `validateLimit(text)`, which returns a number from 0 to 100, or an error
  - `settingsFormHtml(harnesses, limits)`

  A thin `loadLimits()`/`saveLimits()` pair wraps `localStorage` in try/catch, so a browser with storage disabled falls back to defaults. A server-side file was rejected: the PO chose browser-only storage, and the proxy has no state today.
- **Limit passed in, not global:** `projectQuota({ …, limit })` compares against the given limit. `quotaBlockMessage(result, name, limit)` formats it with `String(limit)` (95, 92.5). Callers read `limitFor(loadLimits(), harness)` on every recompute, so a save in another tab applies at the next 2-second quota refresh. The `QUOTA_LIMIT` constant is removed.
- **Warn, don't block (New run):** the existing `role="alert"` `#quota-alert` stays. A `<label><input type="checkbox" id="start-anyway"> Start anyway</label>` is added under it and hidden with it. `blocked` becomes `Boolean(model) && (!quotaLoaded || (message && !startAnyway.checked))`. The page remembers the last alert text, and when the new text differs (it appeared, changed or vanished) the checkbox is unticked. A poll that produces the same text keeps the tick. The submit handler already calls `readQuota()` and then checks `blocked`, so it gets the "re-confirm only if the alert changed" rule for free.
- **Unknown projection is a warning too.** The ticket's point is that the quota no longer forbids a run, and an unknown reading is less certain than a known overrun. Treating both the same keeps one mechanism.
- **Retry uses `window.confirm()`:** the run page has no form to host a checkbox, and the retry is a single action. The dialog reads "<alert text> Retry anyway?". If the user cancels, the alert is shown as it is today.
- **Settings page:** `public/settings.html` plus `public/settings.js`, with `/settings` and `/settings/` added to `PAGES` in `server.mjs`. Save validates every field first and saves all or nothing. Errors appear next to each field (`aria-describedby`). Success shows "Settings saved." in a `role="status"` element. If the catalogue can't be loaded, the page retries every 3 s, like the New run page.
- **Navigation:** a `<a href="/settings">Settings</a>` link is added to the `<nav>` of all four existing pages and the new one.

## Risks / Trade-offs

- [Limits are per browser, so teammates may run with different limits] → This is the PO's decision. The default of 95 keeps behaviour predictable.
- [Users may confirm warnings out of habit] → The checkbox is unticked again whenever the warning changes, and "Start run" stays disabled until it is ticked.
- [Corrupted localStorage] → Parsing is defensive and invalid entries fall back to 95.

## Migration Plan

Nothing is migrated: limits were not stored before, so every harness starts at 95 until set.
