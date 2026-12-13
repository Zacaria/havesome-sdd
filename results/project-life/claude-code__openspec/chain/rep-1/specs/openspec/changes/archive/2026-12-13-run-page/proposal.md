# Proposal

## Why

Right now a run exists only as a row in the list. There is no place to see one run on its own, and after starting a run the user lands back on the list and has to find it there. Ticket 4 gives each run its own page.

## What Changes

- New run page at `/runs/<id>`. It shows the run's label as the heading, followed by Run (the id), Case, Harness, Approach, Model, Status and Created. Case, harness, approach and model show catalogue display names and never ids. A value missing from the catalogue shows "—". Status and Created use the same labels and format as the list.
- The run page refreshes on its own, so status changes appear without reloading.
- An unknown id shows "Run not found" with a link back to Runs.
- The page has the standard header navigation (Runs, New run).
- In the run list, the Run (id) cell and the Label cell become links to the run's page. The rest of the row is not a link.
- The run list follows the same rule: an unknown case, harness or model shows "—" instead of its id.
- **BREAKING (behaviour)**: after the runner accepts a new run, the New run page goes to that run's page instead of the list.
- Out of scope (later tickets): attempt number, retry links, phases, failure reason, results.

## Capabilities

### New Capabilities
- `run-detail`: the page for a single run at `/runs/<id>`. It covers what the page shows, live refresh, the not-found state and the runner-unreachable state.

### Modified Capabilities
- `run-list`: the Run and Label cells link to the run's page. Case, Harness and Model never show a catalogue id: an unknown value shows "—" instead of the id.
- `run-start`: after a run starts, the browser goes to the new run's page instead of the list.

## Impact

- `server.mjs`: serve the run page HTML for `/runs/<id>` paths (`/runs/new` keeps its page).
- `public/`: a new run page (HTML + script + pure view module). `runs-view.js` gets the links in the table. `new-run.js` redirects to `/runs/<id>`.
- Runner API used: `GET /v1/runs/{id}` (404 for unknown) and the catalogue endpoints, including `GET /v1/approaches`.
- Tests: new view tests, plus updated list and server tests.
- README layout section.
