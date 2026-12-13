# Tasks

## 1. Pure helpers

- [x] 1.1 In `public/run-view.js`, add `renderRetryOf(run)` and `renderRetryControl(run)` (design decision 1), and wire them into `renderRun`: "Retry of" goes under the heading, and the control goes after the timeline and failure reason. Add tests in `test/run-view.test.mjs` for: failed and not retried → button; failed with `retried_by` → "Retried as" link; non-failed statuses → nothing; `retry_of` → "Retry of" link; both links on the same page; ids escaped.
- [x] 1.2 In `public/run-view.js`, add `retryOutcome(status, body)` (design decision 3), with tests for: 201 with id → go; 201 without id → message; 409 `already_retried` → lookup; other 409/400/502 → runner message as-is; no message → "The runner refused the retry (HTTP n)."
- [x] 1.3 Update the existing run-view test that asserted "no retry links" so it matches the modified run-detail requirement (attempt number and results still absent).
- [x] 1.4 In `public/runs-view.js`, add the " (attempt N)" suffix for attempt ≥ 2 after the label link (design decision 6). Add tests in `test/runs-view.test.mjs` for attempt 2, attempt 1, a missing attempt, and the cell text.

## 2. Page wiring

- [x] 2.1 Add the `#alert` element (`role="alert"`, hidden) to `public/run.html`.
- [x] 2.2 In `public/run.js`, add a delegated click handler for `[data-retry]`: disable the button and show "Retrying…", send `POST /api/v1/runs/{id}/retry`, then handle the outcome (navigate / re-read the run on `already_retried` / show the alert and re-enable). Clear the alert on a new attempt.
- [x] 2.3 Add small styles in `public/style.css` for `.retry`, `.retry-of`, `.retried-as` and `.attempt`.

## 3. Verify

- [x] 3.1 Run `npm test` and check that every test passes.
- [x] 3.2 Against the fake runner (`/opt/runner`-backed runner on :8000 if available), open a failed run, click Retry, check that the new run's page opens with "Retry of …", that the original shows "Retried as …", and that the list shows "(attempt 2)".
- [x] 3.3 Update `README.md` (run page and list description) to mention Retry, the retry links and the attempt suffix.

## Workflow follow-up

- Archive the change once implementation is verified.
