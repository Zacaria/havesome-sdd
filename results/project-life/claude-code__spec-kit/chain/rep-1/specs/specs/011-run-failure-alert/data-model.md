# Data Model: Alert when a run fails (Ticket 11)

## RunRow (extended, `/api/runs` → `runs[]`)
| Field | Type | Notes |
|---|---|---|
| failure_reason | string \| null | Runner `failure.reason`; null when not failed or no reason. New. |

All other RunRow fields unchanged (specs/010-run-cost-dollars/data-model.md).

## FailureAlert (browser)
| Field | Type | Notes |
|---|---|---|
| id | string | Run id; unique among alerts |
| label | string | Run label at the time of failure |
| reason | string \| null | Failure reason |

Text: `<id> "<label>" failed: <reason>` or `<id> "<label>" failed.`

## WatchState (browser, `localStorage["runControl.failureAlerts"]`, JSON)
| Field | Type | Notes |
|---|---|---|
| v | 1 | Format version; anything else → treated as absent |
| alive_at | number | ms epoch of the last watcher tick (fetch ok or not) |
| known | object | run id → last status seen; replaced by the latest list on each successful tick |
| alerts | FailureAlert[] | Undismissed alerts, newest first |

### Transitions
- **Tick, runner OK, state absent or stale** (`now - alive_at > 180000`): `known` := current statuses; `alerts` kept; nothing raised.
- **Tick, runner OK, fresh**: for each run with `status = failed` and `known[id] ≠ failed` and no alert for id → prepend alert. Then `known` := current statuses.
- **Tick, runner down**: only `alive_at` updated.
- **Dismiss(id)**: remove the alert with that id. `known[id]` stays `failed`, so it is never raised again.
- Corrupt/unavailable storage: treated as absent; watcher still works in memory for that page.
