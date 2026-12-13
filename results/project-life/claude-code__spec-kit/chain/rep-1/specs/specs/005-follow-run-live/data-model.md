# Data model: Follow a run live

## RunView (extends ticket 4)
| Field | From runner | Use |
|---|---|---|
| … ticket 4 fields | | unchanged |
| `phases` | `phases[]` → `{ name, started_at, ended_at }` (ended_at null while current) | timeline |
| `failure` | `failure` → `{ phase, reason }` or `null` | "Failed" row + "Reason: " line |

## TimelineRow (computed, `timelineRows(view)`)
| Field | Value |
|---|---|
| `name` | `queued` \| `build` \| `session` \| `verify` (always all four, in order) |
| `label` | Queued / Building / In session / Verifying |
| `state` | `ended` \| `current` \| `failed` \| `waiting` \| `none` |
| `started_at` | ISO from runner or null |
| `start` | `HH:MM:SS` UTC or '' |
| `value` | duration (G5) \| `in progress` \| `Failed` \| `Waiting` \| '' |

State transitions follow the runner: queued → build → session → verify → done, or → failed from any phase.
