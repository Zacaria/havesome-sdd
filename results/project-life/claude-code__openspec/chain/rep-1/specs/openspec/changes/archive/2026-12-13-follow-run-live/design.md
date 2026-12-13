# Design

## Context

`public/run.js` already polls `GET /v1/runs/{id}` every 3 s, and it re-renders only when the HTML string changes. It stops only on 404. `public/app.js` polls the list every 3 s. The run object already carries `phases` (reached phases in order; the current one has `ended_at: null`) and `failure` (`{phase, reason}`). The runner has its own clock: the fake runner's clock starts at 2026-12-14 09:00 UTC and runs 20× faster than real time, and the real runner exposes no clock. Pure rendering logic lives in `*-view.js` modules that the node tests import.

## Goals / Non-Goals

**Goals:**
- Render the timeline as a pure function of the run object, so it can be tested without a browser.
- Stop polling a run page once the run is done or failed.

**Non-Goals:**
- Any live elapsed-time counter. It would need the runner's clock, which the browser can't rely on.
- A "live"/"finished" indicator, or a total-duration row. The PO left both to our judgement; Status already says whether the run is still going, and four rows are easy to add up. Either can be added later.
- Server-sent events or websockets. Polling is enough at this scale and needs no server change.

## Decisions

- **Phase rows model.** `timelineRows(run)` in `run-view.js` returns four `{ name, started, duration }` entries in the fixed order queued/build/session/verify. It looks up each phase in `run.phases` by `name`. Ignoring position means an unexpected or missing entry can't shift rows. Rules per row:
  - failed run, and this is the failed phase: start time, then `Failed`;
  - failed run, and this phase comes after the failed one: both cells empty;
  - phase not reached: `Waiting` in the Started cell, empty duration;
  - reached, with no `ended_at`: start time, then `in progress`;
  - otherwise: start time, then the formatted duration.

  The failed phase is `failure.phase` if it is one of the four, else the last reached phase. *Alternative:* trust `phases[phases.length-1]` only. Rejected: `failure.phase` is the runner's explicit statement.
- **Formatting helpers.** `formatTimeOfDay(iso)` returns UTC `HH:MM:SS`. `formatDuration(startIso, endIso)` floors to whole seconds and returns `Ns` under 60 s, else `Mm SSs`. Both live in `run-view.js` next to the run page code, and are exported for tests. An invalid or missing timestamp yields the empty string, matching how `formatCreated` degrades.
- **Markup.** A `<table class="timeline">` with columns Phase / Started / Duration goes after the `<dl>`. Start times are wrapped in `<time datetime=…>`. The reason is a `<p class="failure-reason">Reason: …</p>`, escaped with `escapeHtml`. A table reads well and suits screen readers for three aligned columns.
- **Stopping.** In `run.js`, after a successful render, `again = !isFinished(run)`, where `isFinished` is true for status `done` or `failed`. It is exported from `run-view.js` for tests. Errors still retry, as before.
- **Interval.** `POLL_MS = 2000` in both `run.js` and `app.js`.

## Risks / Trade-offs

- [A done/failed run is never refreshed again, so a later change on the runner (e.g. a retry) won't appear] → The spec scopes the page to this run, and retry links are out of scope. Reloading shows the latest state.
- [The runner reports a phase name outside the four] → It is ignored, by spec.
- [2 s polling of the full run list increases load] → The list is small, and the runner is local or in-house.
