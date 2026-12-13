# App HTTP contract — Ticket 10 changes

## GET /
- Between the page head/compare form and `#runs`: `<p id="spend" class="spend" data-field="spent-week">Spent this week: <strong>$16.29</strong></p>`; "—" in place of the amount when the quota window is unavailable. Hidden (`hidden`) when the runner is unreachable on first render.
- Runs table: new last column header "Cost"; each row ends with `<td class="col-cost">$1.06</td>` ("—" when unknown).

## GET /api/runs
- 200 `{ runs: RunRow[], spent_week_usd: number|null }`; each RunRow has `cost_usd`.

## GET /runs/{id}, GET /api/runs/{id}
- Run details: `<dt>Cost</dt><dd>$1.06</dd>` right after Created (before "Retry of"); "—" when unknown. JSON `run.cost_usd`.
