# Proposal

## Why

People start a run and go do something else in Run control. Today a failure is only visible if they happen to look at the run list or the run's page, so they learn about it late. They want to be told as soon as a run fails, wherever they are in the app.

## What Changes

- Every page (Runs, run page, New run, Compare, Settings) checks the runs every 2 s and shows an in-app alert as soon as a run it saw as not failed becomes failed.
- The alert reads exactly `r-0012 "Mini plan" failed: <reason>` and has an "Open run" link to the run's page and a "Dismiss" button. No phase, case or model; no Retry button.
- Runs already failed when the app first sees them never alert. A retry that fails alerts like any other run.
- Alerts are kept in the browser: they stay on every page and after a reload until dismissed; a dismissed alert never comes back. No timeout, no sound, no browser/system notification.
- Several failures give several alerts, newest first.

## Capabilities

### New Capabilities
- `run-failure-alerts`: in-app alerts, shown on every page, for runs that fail while the app is watching them, and their dismissal.

### Modified Capabilities
<!-- none -->

## Impact

- New `public/failure-alerts-view.js` (pure detection, storage and rendering logic) and `public/failure-alerts.js` (polling and DOM wiring), loaded by every HTML page.
- Each `public/*.html` page gets an alerts container and the script; `public/style.css` gets the alert styles.
- New tests in `test/failure-alerts-view.test.mjs`; README updated.
- Uses `GET /v1/runs` only; no server or runner change. State lives in localStorage (`run-control.failure-alerts`).
