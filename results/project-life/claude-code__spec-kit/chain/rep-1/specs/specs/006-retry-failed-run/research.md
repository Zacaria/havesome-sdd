# Research: Retry a failed run

## R1 — How the retry is sent
- **Decision**: An HTML `<form method="post" action="/runs/<id>/retry">` with a "Retry" button. The server calls `POST /v1/runs/{id}/retry` on the runner and answers `303` to `/runs/<new id>`.
- **Rationale**: Mirrors "Start run" (ticket 2/4: POST then 303 to the new run's page); works without JS; one click.
- **Alternatives**: fetch from the browser to a JSON API then `location.assign` — more code, no gain.

## R2 — No double retry
- **Decision**: On `submit`, `run-page.js` disables the button and sets its text to "Retrying…" (the submission is already under way, so disabling does not cancel it). On `pageshow` with `persisted` (back/forward cache), the button is restored. The runner itself refuses a second retry (`409 already_retried`), which is the final guard.
- **Alternatives**: server-side lock — unnecessary given the runner rule.

## R3 — Refusals and unreachable runner
- **Decision**: Runner 4xx → `RunnerRefused`; the app answers `409` (runner's status if 409, else 422) with the run page re-rendered from a fresh fetch, plus `<div class="banner error" role="alert">` with the runner's message as is (R2.5). Runner unreachable / 5xx → `502` with the alert "Can't reach the runner. The run was not retried." and the page as far as it can be fetched (if the run itself can't be fetched, the page falls back to the existing runner-down state). A fresh fetch means an "already retried" refusal also shows "Retried as <id>" instead of the button.
- **Alternatives**: redirect back with a query flag (PRG) — would lose the runner's message or put it in the URL.

## R4 — Where things show
- **Decision**: "Retry of" = a `<dt>Retry of</dt><dd>Retry of <a href="/runs/r-0006"><code>r-0006</code></a></dd>` row after "Created", only when `retry_of` is set. Under the reason, when the run is failed: `retried_by` set → `<p class="retried-as">Retried as <a href="/runs/r-0007"><code>r-0007</code></a></p>`; else the Retry form. Runs list: label cell = link + ` <span class="attempt">(attempt N)</span>` when `attempt > 1` (outside the link so the link text stays the label).
- **Note**: Ticket 4 said the page shows no attempt; this ticket only adds the PO's "Retry of"/"Retried as" — the attempt number appears only in the list (R6.3).

## R5 — Live refresh
- **Decision**: unchanged poller; the Retry form is part of `renderRunBody`, so when a followed run fails, the next refresh renders the button (FR-008). After a run is finished, polling stops (ticket 5) — a retry made elsewhere shows on reload or after a refused retry.
