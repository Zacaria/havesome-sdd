# App HTTP contract additions — Ticket 3

`GET /runs/new` (and the re-rendered page after a refusal) — after the `<form class="new-run">`:

```html
<div class="run-info">
  <section id="model-info" aria-labelledby="model-info-h">
    <h2 id="model-info-h">Model</h2>
    <dl>
      <dt>Context window</dt><dd data-field="context">1M tokens</dd>
      <dt>Input</dt><dd data-field="input-price">$3.00 / M tokens</dd>
      <dt>Output</dt><dd data-field="output-price">$15.00 / M tokens</dd>
      <dt>Cached input</dt><dd data-field="cached-price">$0.30 / M tokens</dd>
    </dl>
  </section>
  <section id="estimate" aria-labelledby="estimate-h" aria-live="polite">
    <h2 id="estimate-h">Estimate</h2>
    <dl>
      <dt>Cost</dt><dd data-field="cost">$0.39</dd>
      <dt>Weekly quota</dt><dd data-field="quota">0.15 %</dd>
    </dl>
    <p class="hint">Based on the case's typical token use.</p>
  </section>
</div>
<script type="application/json" id="catalogue-data">{"models":[...],"cases":[...]}</script>
```

- No model selected: `#model-info` shows "Pick a model to see its context window and prices."; `#estimate` shows "Pick a case and a model to see an estimate."
- Missing value: `—`.
- The existing `#models-data` element is replaced by `#catalogue-data`.
- Runner routes consumed: unchanged (`/v1/models` and `/v1/cases` fields `context_window`, `price`, `quota`, `typical_tokens` now used).
