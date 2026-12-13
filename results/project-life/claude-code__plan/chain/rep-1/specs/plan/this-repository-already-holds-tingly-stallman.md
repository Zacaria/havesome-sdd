# Ticket 11 — Alert when a run fails (DRAFT, pending PO answers)

## Context
Users start a run and navigate elsewhere (Settings, New run, another run, Compare). Today the
only polling is view-scoped: `refresh()` (list, app.js:149) and `refreshRun()` (run page,
app.js:665) share one `timer`/`generation` and stop when the view changes. Nothing watches runs
globally, so a failure goes unnoticed unless the user is looking at it.

Goal: show an alert, on any page, as soon as a run fails, with a link to that run and a dismiss control.

## Approach (tentative)
1. **Global watcher** in `public/app.js`, independent of view timers (own `failTimer`, not the
   shared `timer`/`generation`): poll `GET /v1/runs` every `REFRESH_MS` via `getJSON`.
   - Seed on first successful poll: remember ids of runs already `failed` → no alerts for old failures.
   - Afterwards, a run whose status becomes `failed` (or a new run that appears already failed)
     and wasn't seen failed before → push an alert. Track `seenFailed: Set<id>`.
   - Runner unreachable: silently retry; never alert on fetch errors.
2. **Alert region** in `public/index.html`: `<div id="alerts" aria-live="assertive">` between
   `<header>` and `<main>` (outside all views, so it shows everywhere).
   Each alert: `role="alert"`, text "Run failed: <label> (<id>)" (+ reason if available),
   link `runLink(run, 'Open run')` (handled by existing SPA click router, app.js:1008), and a
   "Dismiss" button (`aria-label="Dismiss alert for run <id>"`).
   - One alert per failed run, stacked newest first; dismissing removes only that one.
   - Clicking "Open run" navigates and dismisses that alert.
   - Dismissed ids kept in `dismissed` set so they don't reappear.
3. **Styles** in `public/styles.css`: `.alert` using existing error colors (`.error`/`status-failed`).
4. Export pure helper `newFailures(prevStatusById, runs)` for testability.

## Files
- `public/app.js` — watcher, alert rendering, start watcher at boot next to `route()`.
- `public/index.html` — `#alerts` container.
- `public/styles.css` — alert styles.

## Open questions for PO (see turn end)

## Verification
- `./start.sh` against the runner; start a run that fails; move to Settings/New run/another run;
  alert appears within ~2s; "Open run" opens `/runs/<id>`; Dismiss removes it; reload does not
  re-alert for already-failed runs.
