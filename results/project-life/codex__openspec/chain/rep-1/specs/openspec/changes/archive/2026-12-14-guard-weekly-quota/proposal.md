# Proposal

## Why

Operators have exhausted the weekly subscription quota twice. The New run page needs to show current usage and protect the final 10% of each harness's quota.

## What Changes

- Display current weekly usage for the selected harness.
- Block New run submissions whose estimated total exceeds 90% or whose quota check cannot be completed.
- Check current usage again before sending a create request to the runner.

## Capabilities

### New Capabilities

### Modified Capabilities

- `run-creation` gains weekly usage visibility and a quota guard.

## Impact

The New run form and its server handler use the runner's weekly quota endpoint and the existing case and model catalog data.
