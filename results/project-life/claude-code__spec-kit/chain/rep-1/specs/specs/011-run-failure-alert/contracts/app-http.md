# Contract: Run control HTTP (Ticket 11 changes)

## GET /api/runs
Unchanged shape; each run row gains `failure_reason` (string | null).

```json
{ "runs": [ { "id": "r-0012", "label": "Mini plan", "status": "failed", "failure_reason": "infra: image build failed", "...": "..." } ], "spent_week_usd": 1.23 }
```

## Every HTML page (list, run, new run, settings, compare, not found)
The layout contains, right after `<header class="top">…</header>`:

```html
<div id="failure-alerts" class="failure-alerts" aria-live="assertive"></div>
```
and, besides the page's own script, `<script type="module" src="/static/failure-alerts-page.js"></script>`.

## Failure alert markup (rendered in the browser into #failure-alerts)
```html
<div class="failure-alert" role="alert" data-run-id="r-0012">
  <p class="failure-alert-text">r-0012 "Mini plan" failed: infra: image build failed</p>
  <p class="failure-alert-actions"><a class="button" href="/runs/r-0012">Open run</a> <button type="button" class="button" data-dismiss="r-0012">Dismiss</button></p>
</div>
```
All text and attributes HTML-escaped; ids URL-encoded in the href (`runPath`).
