# Data Model: A page per run

## Run (from runner, read-only) — `GET /v1/runs/{id}`, see /opt/runner/API.md
Used fields: `id`, `label`, `config.case`, `config.harness`, `config.approach`, `config.model`, `created_at`, `status`. Ignored on this page (PO): `config.protocol`, `attempt`, `retry_of`, `retried_by`, `phases`, `failure`, `result`.

## RunView (view model returned by `/api/runs/<id>`)
```json
{ "id": "r-0012", "label": "openspec after the prompt fix",
  "case": "Bill splitter", "harness": "Codex", "approach": "OpenSpec", "model": "GPT Codex",
  "created_at": "2026-12-14T09:00:00Z", "created": "Dec 14, 09:00",
  "status": "session", "status_label": "In session" }
```
- Names from the catalogue; fall back to the id when missing.
- `created`: list format (`Dec 14, 09:00`, UTC). `status_label`: list labels.

## Display order (RUN_FIELDS)
| Caption | Value |
|---|---|
| Run | `id` |
| Case | `case` |
| Harness | `harness` |
| Approach | `approach` |
| Model | `model` |
| Status | `status_label` (badge, as in the list) |
| Created | `created` (`<time datetime=created_at>`) |
