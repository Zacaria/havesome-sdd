# App HTTP contract changes (Ticket 8)

## GET /runs/new
- Estimate card ends with `<p class="quota-used" data-field="quota-used">Claude Code: 88.6 % of the weekly quota used</p>`.
- When the initial choice is blocked: `<div id="quota-alert" class="banner error" role="alert">This run would take Claude Code over 90 % of its weekly quota.</div>` before the form, and the submit button has `disabled`. When it fits, `#quota-alert` is present with `hidden` and empty.
- `#catalogue-data` gains `harnesses: [{id, name}]` and `quota: { [harnessId]: { used_pct, inflight_pct } }`.
- Quota/runs unreachable: still 200; line reads "<Harness>: weekly quota usage unknown"; start blocked (unknown alert).

## POST /runs/new
- Blocked (over or unknown): 422, no runner `POST /v1/runs`, New run page with the user's choices and the alert.
- Otherwise unchanged.

## POST /runs/{id}/retry
- Failed, not yet retried, and blocked: 422, no runner retry call, run page with the alert (`role="alert"`).
- Otherwise unchanged.
