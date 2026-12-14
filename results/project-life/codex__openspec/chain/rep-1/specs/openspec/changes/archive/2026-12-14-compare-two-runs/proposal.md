## Why

Run history lets users open individual runs, but comparing approaches requires switching between pages. A comparison link lets others open the same pair directly.

## What Changes

- Select two distinct runs in history and open their comparison.
- Show configuration, score, duration, and token counts side by side with differences.
- Give each ordered pair a shareable URL.

## Capabilities

### New Capabilities

- `run-comparison` covers selecting and comparing two runs.

### Modified Capabilities

## Impact

Updates the history controls, live refresh script, styles, and server routes. Uses the runner's existing run detail API.
