# Data model: Retry a failed run

## Runner run object (consumed)
New fields used: `attempt` (integer ≥ 1), `retry_of` (run id or null), `retried_by` (run id or null). See contracts/runner-consumed.md.

## RunView (server/runner.js `fetchRunView`) — additions
| Field | Type | From | Notes |
|---|---|---|---|
| attempt | number | `run.attempt` | defaults to 1 if missing/invalid |
| retry_of | string \| null | `run.retry_of` | |
| retried_by | string \| null | `run.retried_by` | |

## RunRow (server/runner.js `fetchRunRows`) — additions
| Field | Type | Notes |
|---|---|---|
| attempt | number | defaults to 1 |

## Display rules
- `retry_of` set → details row "Retry of" (after "Created").
- `status === 'failed'`: `retried_by` set → "Retried as <id>"; else "Retry" form. Other statuses → neither.
- List: `attempt > 1` → "(attempt N)" after the label.

## State
failed (not retried) —Retry→ failed (retried_by = new) ; new run: queued, attempt + 1, retry_of = old.
