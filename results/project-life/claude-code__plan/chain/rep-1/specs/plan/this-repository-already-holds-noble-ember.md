# Ticket 6 — Retry a failed run (DRAFT, pending PO answers)

## Context
Runs often fail because of infrastructure problems. A failed run's page should offer **Retry**. Retry starts the same run again and opens the new run. The UI should show which run is a retry of which.

Findings:
- Frontend: a vanilla SPA in `public/app.js`, `public/index.html` and `public/styles.css`. `server.mjs` serves the static files and proxies `/api/*` to the runner without changes, so the server needs no changes.
- The runner already returns retry lineage on each run: `attempt`, `retry_of` and `retried_by`. Examples: r-0006 → r-0007, and r-0004 → r-0005, where r-0005 also failed.
- The retry endpoint is not confirmed (see the open questions).

## Proposed approach
1. **index.html (run view):** add a `#retry-run` button and an error area next to it, shown only when `status === 'failed'`. Add `<dt>Retry of</dt>` and `<dt>Retried by</dt>` rows with links to the related runs, hidden when empty. Possibly add an `Attempt` row.
2. **app.js:**
   - In `renderRun`, toggle the Retry button and fill in the lineage links. Reuse `runLink` and `runPath`.
   - Add a `retryRun(id)` handler that posts to the runner's retry endpoint. On success it calls `navigate(runPath(newRun.id))`, the same pattern as `submitForm`. It disables the button while the request is in flight and shows the runner's `message` if the request fails.
   - The existing global click handler already routes `/runs/:id` links inside the SPA.
   - Optional: mark retries in the runs list, e.g. "attempt 2" or a "↻ r-0006" marker.
3. **styles.css:** minor styling for the button and lineage rows.

## Verification
- Start `./start.sh` with the runner on :8000. Open r-0009 (failed) → Retry → the URL changes to the new run, whose page shows "Retry of r-0009".
- Open r-0009 again → it shows "Retried by …".
- Done or running runs show no Retry button.
- Stop the runner → Retry shows the "Can't reach the runner." error and the button becomes usable again.
