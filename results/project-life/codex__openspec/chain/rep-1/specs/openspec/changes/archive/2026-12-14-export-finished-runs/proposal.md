# Proposal

## Why

Operators need to work with finished benchmark results in a spreadsheet.

## What Changes

- Add an Export action to run history that downloads finished runs in a CSV file.
- Include configuration IDs, test counts, token usage, duration, and USD cost in a fixed column order.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `run-list`: Add a CSV download of finished runs.

## Impact

Updates the run history UI and adds a download route to the Node server. Reuses runner history and model prices.
