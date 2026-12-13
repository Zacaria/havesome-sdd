# Ticket 2 — Start a run (DRAFT, pending PO answers)

## Context
Runs can only be started by calling the runner API by hand. Add a "New run" page, reachable from the runs list, with a form (label, case, harness, approach, model) and a "Start run" button that POSTs to the runner via the existing `/api` proxy; on success the run appears in the list, on refusal the runner's reason is shown.

## Current state
- `server.mjs`: static server + `/api/*` proxy to runner; unknown paths fall back to `index.html` (so client-side routes like `/runs/new` already work). Proxy errors use `{error, message, field}`.
- `public/app.js`: list page only; `getJSON`, `loadNames()` (cases/harnesses/models), 5s polling.
- Runner catalog: `/v1/cases`, `/v1/harnesses`, `/v1/approaches`, `/v1/models` (models carry `harness` and `status: active|deprecated`). Runs carry `config.protocol` ("one-shot").

## Proposed approach (to be confirmed)
1. `index.html`: add a "New run" link next to the Runs heading; add a hidden `<section>` with the form (label input, 4 selects, Start run button, error area).
2. `app.js`: tiny router on `location.pathname` (`/` list, `/runs/new` form) with `history.pushState` + `popstate`; polling only on the list view.
3. Form: populate selects from catalog endpoints; model select filtered by chosen harness; submit `POST /api/v1/runs` with JSON; disable button while submitting; on 2xx navigate to list; on error show `message` (and attach to `field` control if given); 502 → "Can't reach the runner".
4. `styles.css`: form styles consistent with existing tokens.

## Verification
- Start `./start.sh` with runner at :8000; open `/`, click New run, submit valid run → appears in list.
- Submit invalid combos (empty label, mismatched harness/model, deprecated model) → runner message shown at the right field.
- Stop runner → unreachable message.
