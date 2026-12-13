# Data Model: See all runs

## Run (from runner, read-only) — see /opt/runner/API.md
| Field | Used for |
|---|---|
| `id` | "Id" column (e.g. `r-0011`) |
| `label` | "Label" column (1–60 chars, HTML-escaped) |
| `config.case` / `config.harness` / `config.model` | looked up to names |
| `created_at` | "Created" column, G4 format, UTC |
| `status` | `queued` → `build` → `session` → `verify` → `done` \| `failed` |

## Catalogue entry (case, harness, model)
`{ id, name }` — the id→name map; fallback to id when missing.

## RunRow (view model returned by `/api/runs`)
```json
{ "id": "r-0011", "label": "Security plan",
  "case": "Advisory audit", "harness": "Claude Code", "model": "Claude Opus",
  "created_at": "2026-12-14T08:50:00Z", "created": "Dec 14, 08:50",
  "status": "done", "status_label": "Done" }
```
Order: same as the runner (newest first); the server also sorts by `created_at` desc (stable) as a guard.
