# Research: Run Failure Alerts

## Failure detection

Use snapshots from the existing shared run list. Poll at the existing two-second cadence because the app already consumes the runner through this status endpoint. A failed run becomes eligible only if it was previously observed in a non-failed state. A failed fetch does not update observations.

## Persistence

Use local storage, scoped to the app origin and browser profile, to preserve alerts and dismissals across reloads. Independent dismissal records take precedence over alert records. Synchronize active tabs through storage events.
