# Proposal

## Why

Operators need to see model limits, rates, and the likely cost of a run before submitting it.

## What Changes

- Display the selected model's context window and token rates on New run.
- Estimate dollars and weekly quota usage when both a case and a model are selected.

## Capabilities

### New Capabilities

### Modified Capabilities

- `run-creation` gains model details and a pre-run cost estimate.

## Impact

The New run form uses the pricing and typical token counts from the existing runner catalogs.
