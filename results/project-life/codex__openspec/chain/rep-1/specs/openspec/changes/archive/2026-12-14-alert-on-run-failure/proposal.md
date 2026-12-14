## Why

Operators can leave a run to work elsewhere in the app and miss its failure. An in-app alert makes the failure visible and provides a direct route to the run.

## What Changes

- Alert when any run in the shared list is observed changing from a non-failed status to failed.
- Show each pending alert on every page and after reload, with a link to the run and a dismissal control.
- Remember dismissals so each dismissed alert stays gone.

## Capabilities

### New Capabilities

- `run-failure-alerts` provides persistent in-app alerts for observed run failures.

### Modified Capabilities

## Impact

The common page shell, browser assets, and a lightweight run-status endpoint backed by the existing runner list.
