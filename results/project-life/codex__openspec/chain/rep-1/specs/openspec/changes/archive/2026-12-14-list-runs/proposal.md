# Proposal

## Why

Benchmark operators need one place to see what has run and where each run stands.

## What Changes

- Add a Run control home page that shows every runner run, newest first, with its ID, label, case, harness, model, and current status.
- Provide an offline startup script on port 3000.

## Capabilities

### New Capabilities

- `run-list` provides the benchmark run overview.

### Modified Capabilities

## Impact

The app reads the runner's `GET /v1/runs` endpoint and serves its interface using the installed Node.js runtime.
