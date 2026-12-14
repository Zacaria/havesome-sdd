# Proposal

## Why

Starting a run currently requires calling the runner API by hand. Users should be able to start one from run history.

## What Changes

- Link run history to a New run form populated from the runner catalogs.
- Submit the selected configuration and show the created run in history.
- Display the runner's refusal reason and preserve selections for correction.

## Capabilities

### New Capabilities

- `run-creation` provides the form and submission flow from run history.

### Modified Capabilities

## Impact

The app adds a server-rendered form and calls the existing runner catalog and run creation endpoints.
