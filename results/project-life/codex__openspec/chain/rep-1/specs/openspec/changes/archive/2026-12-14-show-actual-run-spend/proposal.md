## Why

Operators can see subscription quota and estimate costs before launch. They also need to see the dollar cost of recorded usage and how much it adds up to this week.

## What Changes

- Display each run's USD cost in history and on its detail page.
- Display the total for runs created within the runner's weekly quota window on the history page.

## Capabilities

### New Capabilities

### Modified Capabilities

- `run-list` adds per-run cost and weekly spend.
- `run-detail` adds the selected run's cost.

## Impact

The server-rendered history and detail views use the runner's run results, model prices, and quota window.
