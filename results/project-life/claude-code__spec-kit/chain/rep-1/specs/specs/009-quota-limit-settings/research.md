# Research: Ticket 9

## R1 — Where limits live
- Decision: `localStorage["run-control.quota-limits"]` = JSON object `{ <harness id>: <int 1–100> }`.
- Rationale: PO: "saved in the browser, still there after a reload", not server/runner.
- Alternatives: cookie (sent on every request, could let the server read it — rejected: extra coupling, PO asked for browser storage; a hidden field is simpler); server file / runner (rejected by PO).

## R2 — How the server knows the limit
- Decision: New run and Retry forms carry a hidden `quota_limit` filled by the page script from storage; the server parses it (whole number 1–100) and falls back to 95.
- Rationale: server must still enforce the confirmation (direct posts, stale pages) with the limit the user saw.
- Alternatives: trust the client entirely (rejected: spec FR-007).

## R3 — Confirmation
- Decision: checkbox `name="start_anyway" value="1"` labelled "Start anyway", rendered only when the verdict is over/unknown; submit button disabled until ticked; server requires `start_anyway=1` for over/unknown.
- The server renders "Start run" disabled when confirmation is needed (as Ticket 8 did for the block) and the checkbox `required`; the page script enables the button when ticked. The page script is needed anyway to read the browser-stored limit.

## R4 — Retry
- Decision: Retry form gets `data-harness` and the hidden `quota_limit`; refused retry re-renders the run page (422) with the alert and the retry form including the "Start anyway" checkbox. The run page does not pre-check quota before the first press (no change to run page loading).
- Alternatives: pre-checking on every failed run page load (extra runner calls on every view; rejected).

## R5 — Unknown usage
- Decision: verdict `unknown` behaves like `over` (alert "The weekly quota usage of <Harness> is unknown." + checkbox).

## R6 — Settings page without runner
- Decision: fields come from the runner's harness list; when the runner is unreachable the page shows "Can't reach the runner. Try again in a moment." with a Try again link (same as New run).
