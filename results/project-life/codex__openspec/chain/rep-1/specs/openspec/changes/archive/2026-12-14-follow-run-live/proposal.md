# Follow a run live

## Why

Operators have to reload run pages and history to see execution progress. Run detail also leaves out the phase timings reported by the runner.

## What Changes

- Show queued, build, session, and verification in order, with start times and durations as they become available.
- Follow an open run automatically until it is done or failed.
- Keep run history current while it is open, including new runs and status changes.

## Capabilities

### Modified Capabilities

- `run-detail` gains a phase timeline and automatic updates through terminal status.
- `run-list` gains automatic history updates.

## Impact

The run detail and history pages will use the existing runner read endpoints and phase records.
