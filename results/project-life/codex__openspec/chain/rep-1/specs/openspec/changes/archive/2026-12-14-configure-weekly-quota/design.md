# Design

## Context

The app renders forms on the server and fetches usage and catalogs from the runner. The existing New run check compares projected usage to a constant and serializes check-and-create requests.

## Goals / Non-Goals

Keep settings and the confirmation decision in run control. Retry continues to use its existing endpoint and the runner continues to account for usage.

## Decisions

- Save thresholds by harness ID in a local JSON file. Validate the entire form before saving and replace the file atomically. Use 90% when there is no saved threshold.
- Keep the browser preview responsive using the threshold on the selected harness option. Confirm through a server-rendered step so stale previews and submissions with JavaScript disabled follow the same rules.
- Bind short-lived, single-use confirmation to the submitted run and warned threshold and projection. Recheck on confirmation. Ask again if the threshold changes or the projection rises and still exceeds the threshold.
- Preserve the existing unavailable-data behavior because there is no reliable projection to show in that case.

## Risks / Trade-offs

Settings belong to the app instance and require a writable data path that survives restarts. A confirmation may need to be renewed if another run raises usage.
