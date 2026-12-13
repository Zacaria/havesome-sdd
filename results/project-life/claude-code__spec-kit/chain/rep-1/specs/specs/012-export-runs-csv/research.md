# Research: Export finished runs as CSV

## R1 — Where the CSV is built
- **Decision**: On the server, at `GET /runs.csv`, using the pure module `public/export.js`.
- **Rationale**: The list's `/api/runs` rows carry display names and a cost rounded to the cent. The export needs ids, token counts and a 4-decimal cost, so it reads the raw runner data. A plain URL also works without JS and from curl.
- **Alternatives**: Build the CSV in the browser from `/api/runs`. Rejected: that would need a wider API and duplicate the runner joins.

## R2 — Cost with four decimals
- **Decision**: Add `runCostExact(tokens, price)` to `cost.js`, using the same formula and null rules as `runCost` but unrounded. `runCost` becomes `roundHalfUp(runCostExact, 2)`. The export writes `roundHalfUp(x, 4).toFixed(4)`.
- **Check**: r-0008 gives (198010×15 + 31727×75 + 1260737×1.5)/1e6 = 7.2407805, which rounds to `7.2408` (the PO's example).

## R3 — CSV dialect
- **Decision**: RFC 4180. Fields are joined by `,` and lines end with CRLF, including after the last line. A field is quoted only if it contains `,`, `"`, CR or LF, with `"` doubled inside. UTF-8 without BOM, so the header row is byte-exact. No formula neutralisation, because the PO asked for values as is.

## R4 — Download UX and errors
- **Decision**: `<a class="button" id="export" href="/runs.csv" download="runs.csv">Export</a>`. The server sends `text/csv; charset=utf-8` and `content-disposition: attachment; filename="runs.csv"`. `export-page.js` intercepts the click: it fetches; if the response is OK it saves the blob through a temporary object-URL link named `runs.csv`; otherwise it shows `#export-error` with "Can't reach the runner. The runs were not exported." When the runner is unreachable the server returns 502 text/plain with the same message.
- **Alternatives**: A plain link only. Rejected, because on a 502 the browser would save or show an error page instead of telling the user in the app.

## R5 — Which runs, which order
- **Decision**: Status `done` or `failed`. Newest `created_at` first, with ties keeping the runner's order (the same order as the list).
