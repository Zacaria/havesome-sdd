# Design

## Context

See proposal.md for the motivation and specs/ for the behaviour. Current state:

- `public/run.js` polls `GET /v1/runs/{id}` every 2 s and replaces `#run`'s `innerHTML` only when the rendered HTML changes. It stops polling once the run is `done` or `failed`.
- `public/run-view.js` holds the pure rendering (`renderRun`, `renderTimeline`), which the node tests cover. `public/runs-view.js` holds the list rendering.
- `server.mjs` already forwards every method under `/api/*`, and answers `502 runner_unreachable` with a JSON message when the runner is down.
- The runner's run object carries `attempt`, `retry_of` and `retried_by`. `POST /v1/runs/{id}/retry` answers `201` with the new run, or `409` `not_failed` / `already_retried`.

## Goals / Non-Goals

**Goals:** keep the rendering pure and tested, and keep the browser glue in `run.js` thin.

**Non-Goals:** following a failed run after it stops polling (e.g. noticing someone else's retry live), and any server change.

## Decisions

1. **The retry control is rendered by `renderRun`.** A new pure `renderRetryControl(run)` returns the Retry button (`<button type="button" class="retry" data-retry>Retry</button>`), or `<p class="retried-as">Retried as <a href="/runs/r-0007">r-0007</a></p>`, or `''`. It sits after the failure reason inside `renderTimeline`'s output position, so it stays within `#run`. `renderRetryOf(run)` returns `<p class="retry-of">Retry of <a …>r-0006</a></p>` (or `''`), placed between the heading and the details. Ids are escaped and links use the existing `runHref`.
   - Alternative: static button in `run.html`, toggled by `run.js`. Rejected because then the visibility rule couldn't be unit-tested next to the rest of the page.
2. **Click handling by delegation on `#run`.** `run.js` listens for clicks on `[data-retry]`. The button is created by `innerHTML`, and a failed run has stopped polling, so the button won't be replaced mid-request. While submitting, the handler sets `disabled` and the text "Retrying…" directly on the element. A module-level `retrying` flag guards against double submits.
3. **Response handling is a pure function.** `retryOutcome(status, body)` returns either `{ go: '<id>' }` (201 with an id), `{ lookup: true }` (409 `already_retried`), or `{ message }`. For the message it reuses `refusalMessage`'s rule: the runner's `message` as-is, otherwise "The runner refused the retry (HTTP n)." A thrown `fetch` (network failure) shows "Cannot reach the runner. Try again." A 502 from our proxy carries the proxy's own message.
4. **already_retried → re-read the run.** `run.js` fetches `GET /v1/runs/{id}`. If `retried_by` is set it navigates there (`location.assign(runHref(id))`). Otherwise it shows the runner's original 409 message, re-renders, and re-enables.
5. **Alert element.** `run.html` gets `<div id="alert" class="alert" role="alert" hidden>` after `#run`, using the existing `.alert` style from the New run page. The `#banner` stays reserved for "runner unreachable while polling".
6. **List suffix.** `runRow` gains `attempt` text: `" (attempt N)"` when `attempt` is an integer ≥ 2, else `''`. It is rendered after the label link as `<span class="attempt">`, so the link text stays the label itself. The cell's text content reads "Label (attempt 2)".

## Risks / Trade-offs

- [A failed run's page is left open while someone else retries it, so it still shows "Retry"] → decision 4 turns the resulting 409 into navigation to the existing retry.
- [The runner answers 201 without an id] → treated as a refusal message ("The runner refused the retry (HTTP 201).") rather than navigating to a broken URL; unlikely in practice.
