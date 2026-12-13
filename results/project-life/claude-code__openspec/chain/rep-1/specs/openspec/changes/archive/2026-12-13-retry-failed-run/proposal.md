# Proposal

## Why

Runs fail, often because of flaky infrastructure, and trying again today means calling the runner API by hand. Ticket 6 adds a one-click "Retry" on a failed run's page that starts the same run again and opens the new run. People also need to see which run is a retry of which.

## What Changes

- On the run page, a failed run that has not been retried yet shows a **Retry** button below its failure reason. Any failure reason qualifies. There is no confirmation step.
- Clicking Retry sends `POST /v1/runs/{id}/retry`. While the request is in flight the button is disabled and reads "Retrying…". On success the browser opens the new run's page (`/runs/<new id>`).
- If the runner answers `409 already_retried` (someone retried the run first), the page reads the run again and opens its existing retry. On any other refusal, or when the runner can't be reached, the page stays put, shows the runner's message as-is in an alert (`role="alert"`), and the button can be clicked again.
- A failed run that was already retried shows "Retried as r-0007" in place of the button, linking to the retry.
- A run that is a retry shows "Retry of r-0006" under its heading, linking to the original run. Only the direct parent and the direct child are shown, not the whole chain.
- In the run list, a retry's label is followed by its attempt number, e.g. "Living docs first try (attempt 2)". First attempts show no suffix, and no new column is added.
- **Change to the run page spec**: the run-detail spec currently says the page "SHALL NOT show attempt, retry links or results". Retry links become allowed; attempt and results stay hidden.

## Capabilities

### New Capabilities

- `run-retry`: Retrying a failed run from its page: when the Retry button appears, what clicking it does, how refusals are handled, and the "Retry of" / "Retried as" links between a run and its retry.

### Modified Capabilities

- `run-detail`: the Run page content requirement now allows the retry links and the Retry button (still no attempt number or results).
- `run-list`: the Label cell of a retry shows "(attempt N)" after the label.

## Impact

- `public/run-view.js`: pure helpers for the lineage links and the retry control, plus a helper that turns a retry response into a message.
- `public/run.js`, `public/run.html`: retry click handling, alert element.
- `public/runs-view.js`: label suffix for attempt > 1.
- `public/style.css`: small styles for the button and links.
- Tests for the new helpers. `server.mjs` already forwards `POST /api/*` to the runner, so it needs no change.
- Runner route used: `POST /v1/runs/{id}/retry` (`201` new run; `409 not_failed`, `409 already_retried`).
- Out of scope: quota checks before a retry (the client has no quota rule yet), retrying from the list, showing the whole retry chain, showing the attempt number on the run page.
