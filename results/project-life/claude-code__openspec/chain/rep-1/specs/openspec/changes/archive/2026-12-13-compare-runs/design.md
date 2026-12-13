# Design

## Context

Run control is a no-dependency Node server (`server.mjs`) plus static ES modules in `public/`. Each page has a pure view module that the node tests share (`runs-view.js`, `run-view.js`, `new-run-view.js`), a small browser script, and an HTML file. The home list rebuilds its table HTML every 2 s and only swaps `innerHTML` when the HTML changes. The run page already has helpers this change can reuse: `formatDuration`, `nameOf`, `escapeHtml`, `runHref` and `MISSING`. See proposal.md for the motivation and specs/ for the behaviour.

## Goals / Non-Goals

**Goals:**
- Keep the comparison logic pure and testable in `compare-view.js`.
- Keep the URL the only state, so a link always shows the same comparison.

**Non-Goals:**
- Auto-refreshing the Compare page once it is shown. The PO did not ask for it; reloading the page shows newer results.
- Comparing more than two runs, highlighting differences, colouring better/worse, relative % changes, and cost or cached tokens.
- Any runner API change.

## Decisions

1. **Checkbox inside the Run cell, not a new column.** The run-list spec says there are exactly seven columns, and the tests enforce it. Putting the checkbox before the id in the Run cell keeps that contract. The checkbox gets `aria-label="Select r-0010"`. The alternative was an eighth, untitled column, which would have meant changing an existing requirement.
2. **Selection kept in `app.js`, rendered into the HTML.** `renderRunsTable(runs, catalogue, selected)` takes a `Set` of selected ids and writes `checked` on those boxes. The table HTML then includes the selection, and the "swap only when changed" refresh keeps working without losing what the user checked. Each refresh, the selection is trimmed to ids still present in the list. Clicks are handled by one delegated `change` listener on `#runs`.
3. **Compare button lives in `index.html`** (`<button id="compare" disabled>Compare</button>` above `#runs`), so table re-renders never touch it. A pure helper `compareHref(ids)` returns `/compare?a=…&b=…` (or `null` unless there are exactly two ids). It orders the ids by `localeCompare(…, undefined, { numeric: true })`, so r-0009 comes before r-0010, and encodes them with `URLSearchParams`.
4. **The Compare page uses `a` and `b` as given.** Links from the list are already ordered. A hand-edited link is shown exactly as written, so the page never reinterprets a shared URL. When `a === b`, the page shows the comparison with zero differences; there is no reason to refuse it.
5. **Data loading in `compare.js`:** fetch the catalogue (cases, harnesses, approaches, models) and `GET /v1/runs/{a}` and `/v1/runs/{b}` in parallel. A 404 means not found. Any other failure or a 502 shows the unreachable banner and retries in 2 s until the first success. The page then stops; there is no polling afterwards.
6. **Formatting helpers in `compare-view.js`:**
   - `formatSeconds(s)` follows the run page's duration rules (`30s`, `4m 00s`, `75m 05s`). It is exported from `run-view.js` and reused, and `formatDuration` is refactored to call it, so there is one source for the format.
   - `formatCount(n)` uses `Intl.NumberFormat('en-US')`.
   - `signed(diff, fmt)` returns `"0"` for zero, `"+" + fmt(diff)` for a positive difference, and `"-" + fmt(|diff|)` for a negative one. It uses an ASCII hyphen, as in the PO's examples.
   - A value is missing (`—`) unless it is a finite number. When either side is missing, the difference is `''`.
7. **`compareRows(a, b, catalogue)`** returns `[heading, aText, bText, diffText]` for the nine rows. `renderCompare` builds the table and, when `a.config.case !== b.config.case`, puts the notice paragraph before it. `parseCompareQuery(search)` returns `{ a, b }` with empty strings dropped.
8. **Server:** add `/compare` and `/compare/` to `PAGES`, mapped to `compare.html`. `serveStatic` already ignores the query string because it uses `URL.pathname`.

## Risks / Trade-offs

- [The Compare page doesn't refresh, so a run still in progress keeps showing "—"] → This is documented in the README. Adding polling later would not change the specs' rows or formats.
- [Ids without a numeric part sort as plain text] → The runner's ids are `r-NNNN`. Numeric `localeCompare` still gives a stable order for other ids.
- [A checkbox in the Run cell could be clicked by mistake when aiming for the link] → The checkbox and the link are separate elements, and checking the box never navigates.
