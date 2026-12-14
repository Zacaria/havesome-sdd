# Proposal

## Why

Operators need to adjust their weekly quota margin by harness and decide when a run is worth crossing it.

## What Changes

- Add a Settings page that saves a weekly quota threshold per harness.
- Warn when the projected weekly usage exceeds that threshold and require explicit confirmation before starting the run.

## Capabilities

### New Capabilities

- `quota-settings` stores weekly quota thresholds by harness.

### Modified Capabilities

- `run-creation` uses each harness's threshold and allows confirmed runs above it.

## Impact

The run control app adds a settings form, local persistence, and a confirmation step to New run.
