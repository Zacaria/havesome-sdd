# Proposal

## Why

The weekly quota shows how much of the subscription a run uses, but not what it costs in money. The team wants to see each run's cost in dollars and how much has been spent this week, without working it out from token counts and price lists (Ticket 10).

## What Changes

- Each finished run (done or failed) gets a dollar cost: (input tokens × input price + output tokens × output price + cached tokens × cached input price) / 1,000,000. The tokens come from the run's `result.cost`, and the prices are the model's current catalogue `price`. Cached tokens count.
- The run list gets a "Cost" column after "Status", e.g. "$0.68". A run that has no result yet shows "—". A run that failed before its session shows "$0.00".
- Above the run list, a line reads "Spent this week: $16.29". This is the sum of the costs of the runs created inside the current weekly quota window (`GET /v1/quota` `window`), failed runs included.
- The run page shows a "Cost" field after "Created", with the same values as the list.
- Decisions made where the PO left them to us:
  - A run whose model or price the catalogue doesn't know shows "—", and it adds nothing to the weekly total.
  - Amounts are always shown in dollars with two decimals, so an amount under half a cent shows "$0.00".
  - The weekly total adds the runs whose cost is known. While the quota window can't be read, the line reads "Spent this week: —".
  - The Compare page is unchanged.

## Capabilities

### New Capabilities
- `run-cost`: how a run's dollar cost is computed and formatted, and how the weekly spend total is computed.

### Modified Capabilities
- `run-list`: the list has eight columns, with "Cost" after "Status", and a "Spent this week" line above the table. This also updates the selection requirement's "seven columns" wording.
- `run-detail`: the run page fields gain "Cost" after "Created". The page still shows no test counts, token counts or attempt number.

## Impact

- `public/runs-view.js`: cost column and weekly total rendering.
- `public/app.js`: loads model prices and the quota window.
- `public/run-view.js` and `public/run.js`: the Cost field.
- A new pure cost helper shared by both pages, plus tests.
- README. No server or runner API changes: the client uses the existing `GET /v1/models`, `GET /v1/quota` and `GET /v1/runs`.
