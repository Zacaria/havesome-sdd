# Design

## Context

- `public/new-run-view.js` holds the pure New run logic (`estimateRun`, `formatPct`, line rendering), and node tests cover it. `public/new-run.js` loads the catalogue once and has a single `#alert` (`role="alert"`) above the form for "runner unreachable" and refusal messages. "Start run" is disabled only while the catalogue hasn't loaded or a request is in flight.
- `public/run.js` handles "Retry" (`POST /v1/runs/{id}/retry`) and shows refusals in its own `#alert`.
- Runner: `GET /v1/quota` returns `{ window, harnesses: [{ harness, used_pct }] }`, rounded to 2 decimals, and counts only finished runs. `GET /v1/runs` lists every run with `status` and `config`. The runner never checks quota (see `/opt/runner/API.md`).

## Goals / Non-Goals

**Goals:**
- One pure function decides "allowed / over / unknown" from the quota report, the catalogue and the selection. Both pages and the tests use it.
- Block before the request goes out, on both the New run page and Retry.

**Non-Goals:**
- No server-side enforcement in `server.mjs`. The proxy stays transparent, and the API leaves the rule to the client UI.
- No display of the window's reset date and no projection line (PO decision).
- No quota guard on anything other than starting and retrying runs.

## Decisions

1. **Pure helpers in `new-run-view.js`.**
   - `formatUsedPct(x)` → "88.6", or null when x is not a number.
   - `quotaLinesHtml(harnesses, quota)` renders one `<p>` per catalogue harness.
   - `usedPct(quota, harnessId)` returns the harness's number, or null.
   - `projectQuota({ harness, caseItem, model, quota })` returns `{ status: 'ok' | 'over' | 'unknown', projected }`.
   - `quotaBlockMessage(result, harnessName)` returns the alert text, or `''` when the run is allowed.

   `run.js` imports them from `new-run-view.js`; that cross-page import is cheaper than a new module. *Alternative:* a separate `quota-view.js`. That is also reasonable, but the estimate code it depends on already lives in `new-run-view.js`.
2. **Projection = reported usage + this run's estimate, nothing else.** This is the PO's rule ("used + estimated quota above 90"). Counting runs still under way was considered and dropped during implementation. It departs from the PO's rule, and on the fake runner it double-counts: its starting history (r-0011, a Claude Code run in session) is already included in the reported 88.6 %, so even the default state would block a Claude Opus run. The trade-off is that runs started back to back are each checked against usage that doesn't include the others yet.
3. **Numbers as shown, then an exact comparison.** Each run's estimate counts as the "Estimated quota" line shows it, rounded to 2 decimals. Bill splitter on Claude Opus is 0.444 but counts as 0.44, so a user who sees 89.56 % used and an estimate of 0.44 % lands on exactly 90 % and is allowed. The sum is normalised with `toPrecision(12)`, which removes binary float noise such as 90.00000000000001, and blocked when it is `> 90`. *Alternative:* use the unrounded estimate. Rejected, because the block would then disagree with the numbers on screen.
4. **Separate quota alert.** A `#quota-alert` (`role="alert"`) sits inside the Weekly quota section, under the lines. Keeping it apart from `#alert` means refusal and connection messages don't overwrite the block message, and the reverse. Start is disabled when `!ready || submitting || blocked`.
5. **Refresh loop.** `GET /v1/quota` is polled every 2 s from page load; a failure gives null data, so the run is unknown and blocked. On submit, it is fetched again and the projection recomputed before the POST. If the run is blocked, the page updates the alert and does not send the POST.
6. **Retry check.** On click, `run.js` fetches cases, models, harnesses and the quota report in parallel and calls `projectQuota` with the failed run's config. If the run is blocked, it shows the message in the existing `#alert` and re-enables the button. Otherwise it continues with the existing retry flow unchanged.

## Risks / Trade-offs

- [Two users starting runs at the same moment can both pass the check] → This is accepted: the runner has no atomic quota check, and the margin to the real limit (100 %) absorbs one run.
- [Runs started in quick succession are each checked against usage that excludes the others still running] → Accepted per the PO's rule; the 10-point margin to the real limit absorbs it.
- [Until the first quota read finishes, Start stays disabled with no alert] → Avoids a flash of "Cannot check…" on page load; the read takes milliseconds.
- [Polling adds two requests every 2 s] → These are small JSON responses on a local runner, the same cadence as the home page.
