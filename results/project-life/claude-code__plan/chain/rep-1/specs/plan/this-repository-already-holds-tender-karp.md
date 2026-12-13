# Ticket 3 — Model details and run estimate on "New run"

## Context
Before starting a run, the user wants to see the chosen model's context window and prices, plus an estimated cost in dollars and in weekly quota for the chosen case. The runner already returns all the needed data, so only the frontend changes:
- `GET /v1/models` gives `context_window`, `price.input_per_mtok`, `price.output_per_mtok` and `quota.pct_per_mtok`.
- `GET /v1/cases` gives `typical_tokens.input` and `typical_tokens.output`.

`openForm()` already loads and caches both lists in `catalog` (`public/app.js:125`).

## Rules agreed with the PO
- Cost = input/1M × input_per_mtok + output/1M × output_per_mtok. Cached tokens are ignored.
- Quota = (input + output)/1M × pct_per_mtok.
- Show one number each, rounded to 2 decimals in every case: `Estimated cost: $1.95`, `Estimated quota: 0.44 %` (with a space before %).
- Context window shows as `200K tokens` or `1M tokens`.
- Prices: `Input: $15.00 / M tokens` and `Output: $75.00 / M tokens`. No cached line.
- Case and Model keep their current defaults (the first item in each list). Both sections update whenever case, harness or model changes.
- Two headed sections, "Model" and "Estimate", go under the form fields.
- No warnings or highlighting. Typical input is counted across the whole session, so comparing it to the context window would mislead.

## Changes

### `public/index.html`
After the Model `<select>` and before `.actions`, add:
```html
<section id="model-info" class="info" aria-live="polite">
  <h3>Model</h3>
  <dl><dt>Context window</dt><dd id="i-context"></dd>
      <dt>Input</dt><dd id="i-input"></dd>  <!-- shows "Input: $15.00 / M tokens" -->
      <dt>Output</dt><dd id="i-output"></dd></dl>
</section>
<section id="estimate" class="info" aria-live="polite">
  <h3>Estimate</h3>
  <p id="e-cost"></p><p id="e-quota"></p>
</section>
```
The visible text uses the exact strings above. A simple `<p>` per line is fine: "Context window: 200K tokens", "Input: $15.00 / M tokens", "Output: $75.00 / M tokens", "Estimated cost: $1.95", "Estimated quota: 0.44 %".

### `public/app.js`
These are pure functions, exported the same way as `modelsFor` and `formatCreated`:
- `formatContextWindow(n)`: values of 1,000,000 or more become `${n/1e6}M tokens`; anything else becomes `${n/1000}K tokens`. Trailing zeros are trimmed, so 1000000 → "1M tokens" and 200000 → "200K tokens".
- `formatMoney(x)`: `'$' + round2(x).toFixed(2)`.
- `round2(x)`: `Math.round((x + Number.EPSILON) * 100) / 100`. The epsilon stops float error from rounding values like 0.8999… or 0.125 the wrong way.
- `estimateCost(model, kase)`: `(in*price.input_per_mtok + out*price.output_per_mtok) / 1e6`.
- `estimateQuota(model, kase)`: `(in + out) / 1e6 * quota.pct_per_mtok`.
- `updateDetails()`: reads the current `f-case` and `f-model` values and finds them in `catalog`.
  - Fills the Model section and the Estimate section.
  - If no model is selected (the harness has no models), it hides both sections.
  - If there's a model but no case, it shows the Model section and hides Estimate.
  - Fields missing from the data show "—".

Wiring:
- Call `updateDetails()` at the end of `fillModels()`. That covers harness changes and the first time the form opens.
- Add `change` listeners on `f-case` and `f-model` that call `updateDetails`.

### `public/styles.css`
Light styling only:
- `.info { border-top: 1px solid var(--line); padding-top: 8px; margin-top: 8px; }`
- `.info h3 { font-size: 14px; margin: 0 0 4px; }`
- `.info p { margin: 2px 0; font-variant-numeric: tabular-nums; }`

## Verification
1. `./start.sh` with the runner on :8000. Open `/runs/new`.
2. Defaults (Bill splitter + Claude Opus) show:
   - `Context window: 200K tokens`, `Input: $15.00 / M tokens`, `Output: $75.00 / M tokens`
   - `Estimated cost: $1.95` (0.06×15 + 0.014×75)
   - `Estimated quota: 0.44 %` (0.074×6)
3. Switch to Sonnet. It should show `1M tokens`.
4. Switch harness to Codex. The Model section updates to GPT Codex (`400K tokens`, `Input: $1.25 / M tokens`).
5. Switch case to Model access requests. The estimate updates.
6. GPT Codex Mini on Bill splitter shows `$0.04` and `0.06 %`.
7. Check the pure functions in the browser console with `const m = await import('/app.js')`. Importing `app.js` in Node won't work because it touches the DOM as soon as it loads. Also confirm that 1000000 → "1M tokens" and 200000 → "200K tokens".
