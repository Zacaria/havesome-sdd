## Context

The Node server renders run history and detail as HTML. Runner detail supplies a `phases` array with `name`, `started_at`, and `ended_at` fields. Verification is named `verify` by the runner. Failed runs can end before reaching all phases.

## Decisions

- Render the initial page and each refreshed region with the existing server-side renderers. A shared browser script polls the current page every five seconds and replaces the live region only when it changes. This reuses the established runner routes and works with the initial server-rendered page.
- Calculate completed durations from the two runner timestamps and active durations from the server clock. Render unstarted phases in their lifecycle position so operators can see what is ahead.
- Stop following terminal runs and schedule each poll after the preceding one finishes. History continues following even when all listed runs are terminal, since a new run may arrive.
- Keep the prior snapshot on failed polls. Preserve focus on a history link when its row remains present after an update.

## Migration Plan

Deploy the server and its browser assets together. Existing runner records and endpoints support the change without a data migration.
