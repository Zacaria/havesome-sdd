# Contract: app HTTP additions (Ticket 12)

## GET /runs.csv (also HEAD)
- 200 `content-type: text/csv; charset=utf-8`, `content-disposition: attachment; filename="runs.csv"`, `cache-control: no-store`.
  Body: header `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd` + CRLF, then one line + CRLF per Done/Failed run (see data-model.md).
- 502 `text/plain; charset=utf-8`, body `Can't reach the runner. The runs were not exported.` when `/v1/runs` or `/v1/models` is unreachable.
- Other methods: 405 (same as the other routes).

## Runs list `/`
- `<a id="export" class="button" href="/runs.csv" download="runs.csv">Export</a>` next to the Compare button.
- `<div id="export-error" class="banner error" role="alert" hidden>`, shown with the 502 message when an export fails.

## Runner endpoints consumed
- `GET /v1/runs` (`id, label, config.{case,harness,approach,model}, status, created_at, result.tests.{passed,total}, result.cost.{input_tokens,output_tokens,cached_tokens,duration_s}`)
- `GET /v1/models` (`id, price.{input_per_mtok,output_per_mtok,cached_input_per_mtok}`)
