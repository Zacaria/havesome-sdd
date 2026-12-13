# Design

## Context

Run control is a multi-page static app (`public/*.html`), each page with its own module script polling the runner through `/api/*` every 2 s. There is no push channel: the runner only offers `GET /v1/runs`. Per-browser state already lives in localStorage (`run-control.quota-limits`), and pure logic sits in `*-view.js` modules tested with `node --test`.

## Goals / Non-Goals

**Goals:** detect failures on any page, survive navigation/reload, keep detection and rendering testable as pure functions.

**Non-Goals:** browser/system notifications, sound, server-side state, a Retry action on the alert.

## Decisions

1. **Shared alert script on every page.** A new `public/failure-alerts.js` module, added to each HTML page with a `<div id="failure-alerts">` at the top of `<main>`, polls `GET /api/v1/runs` every 2 s on its own. *Alternative:* hooking into each page's existing poll — rejected, the pages poll different endpoints (run page fetches one run, Settings polls nothing) and coupling would touch every page script.

2. **State in localStorage `run-control.failure-alerts`:** `{ watching: { <id>: <created_at> }, alerts: [{ id, label, reason }] }`.
   - `watching` holds runs last seen not failed. On each poll: a listed run that is `failed` and is in `watching` with the same `created_at` becomes an alert (prepended, deduplicated by id) and leaves `watching`; non-failed runs are (re)added; ids no longer listed are dropped. Failed runs never seen before are ignored, which gives "already failed when first seen never alerts". `created_at` guards against the fake runner's reset reusing ids.
   - Alerts store label and reason at detection, so they render after a reload even when the runner is unreachable.
   - Dismiss removes the alert; the run is no longer in `watching` and can't re-enter it (failed is final), so it never comes back. No separate dismissed list is needed.
   - State is read from storage right before each update and written back immediately (synchronous), so several tabs share one state; a `storage` event re-renders other tabs, so dismissing in one tab hides it everywhere.

3. **Pure module `public/failure-alerts-view.js`:** `parseState`, `updateState(state, runs)`, `dismiss(state, id)`, `alertText(alert)`, `alertsHtml(alerts)` with HTML escaping. Text: `` `${id} "${label}" failed: ${reason}` ``; when a reason is missing, `<id> "<label>" failed.`; when the label is missing, `<id> failed: <reason>`.

4. **Markup:** each alert is a `<div class="failure-alert" role="alert">` with the text, `<a href="/runs/<id>">Open run</a>` and `<button type="button" data-dismiss="<id>" aria-label="Dismiss alert for <id>">Dismiss</button>`. The container is only rewritten when the HTML changes (avoids re-announcing). Styled like the existing red `.banner`.

5. **Opening the run does not dismiss** — the PO asked that alerts stay until dismissed.

## Risks / Trade-offs

- [Extra `GET /v1/runs` per page every 2 s, doubling it on the Runs page] → small payload, local runner; acceptable.
- [Two tabs updating at the same moment could both write] → both compute from the same storage and dedupe by id; worst case one poll of delay.
- [A run that both starts and fails between two polls while no page is open is never seen not failed] → it doesn't alert; consistent with "only not-failed → failed".
- [localStorage unavailable/corrupt] → treat as empty state; alerts then only live for the page.

## Migration Plan

Static files only; no migration. Rollback = remove the script tags.
