# Proposal

## Why

Operators need to rerun failed jobs without recreating their configuration. Run detail pages should show how attempts are related.

## What Changes

- Offer a one-click Retry action on eligible failed runs and redirect to the new attempt.
- Link directly between a failed run and its retry.

## Capabilities

### New Capabilities

### Modified Capabilities

- `run-detail` gains retry actions and links between attempts.

## Impact

The run detail page and web server use the runner's existing retry endpoint and relationship fields.
