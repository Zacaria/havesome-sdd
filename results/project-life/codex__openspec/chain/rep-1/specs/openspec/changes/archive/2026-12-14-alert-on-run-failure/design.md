## Context

The Node server renders a common shell for the run, settings, and comparison pages. The existing five-second live refresh follows history and individual run details.

## Goals / Non-Goals

Show observed failures wherever the operator is in the app. Keep pending alerts and dismissals in the same browser across navigation and reload.

## Decisions

- Poll a compact same-origin snapshot of the shared runner list once per second while an app page is open. Start polling on each page and refresh when a background page becomes visible. The server sends only run IDs, labels, and statuses.
- Use run snapshots already rendered in history, detail, and comparison so observations shown on those pages also count.
- Store each run's observation state under its own browser storage key. Remember first-seen failures and dismissals as terminal states. Keep pending alert labels so alerts can render immediately on page load, even during runner outages.
- Render accessible alerts in a fixed region in the shared shell. Each alert has an encoded link to run details and a native dismiss button. Leave the current page and focus in place when an alert arrives.

## Risks / Trade-offs

Detection latency depends on the polling interval, request time, and browser throttling. Browser storage scopes observations and dismissals to that browser profile.
