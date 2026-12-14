# Proposal

## Why

Run history gives operators a summary. A dedicated page gives each run a direct URL and exposes its full configuration and creation time.

## What Changes

- Open a run's detail page from its history row.
- Show the run label, full configuration, status, and creation time.
- Redirect successful submissions directly to the new run's page.

## Capabilities

### New Capabilities

- `run-detail` covers direct access to an individual run and its details.

### Modified Capabilities

- `run-list` adds navigation from each history row.
- `run-creation` changes the destination after a successful submission.

## Impact

The Node server adds an individual run route and updates the history markup and successful form redirect.
