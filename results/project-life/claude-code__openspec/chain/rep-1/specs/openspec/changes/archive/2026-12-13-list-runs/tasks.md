# Tasks

## 1. Server and start script

- [x] 1.1 Create `server.mjs`: serve `public/` (index.html at `/`, correct content types, no path traversal) and proxy `GET /api/*` to `${RUNNER_URL}` (default `http://localhost:8000`), answering 502 `runner_unreachable` when the runner is down. Verify with `test/server.test.mjs` (a stub runner on a random port: proxied JSON passes through, unreachable gives 502, `/` gives HTML, `/../` is refused).
- [x] 1.2 Create executable `start.sh` (`PORT` defaults to 3000) and `package.json` with `"test": "node --test"`. Verify that `./start.sh` serves `/` and that `curl localhost:3000/api/v1/runs` returns the runner's runs.

## 2. Run list view logic

- [x] 2.1 Create `public/runs-view.js` with `statusLabel`, `formatCreated`, `nameOf` (falls back to the id), `escapeHtml`, `sortRuns` and `renderRunsTable` (the seven columns in order, "No runs yet." when empty). Verify with `test/runs-view.test.mjs`, covering every spec scenario for columns, names, unknown ids, status labels, Created format, ordering, escaping and the empty state.

## 3. Home page

- [x] 3.1 Create `public/index.html`, `public/app.js` and `public/style.css`: load the catalogue, render runs, poll every 3 s with a non-overlapping timer, reload the catalogue when a run has an unknown id, and show an "unreachable" banner that keeps the last table and clears on recovery. Keep the styling plain and readable, with a status colour per state. Verify in the running app against the live runner: 11 rows newest first; after `POST /v1/runs`, the new run appears at the top within 5 s and moves from Queued onwards; stopping the proxy target shows the banner.
- [x] 3.2 Add a short `README.md` (how to start, `RUNNER_URL`, `PORT`, tests). Verify that the documented commands work.

## 4. Integration check

- [x] 4.1 Run `npm test` (all pass) and `openspec validate list-runs --strict`.

## Workflow follow-up

- Archive the change once implementation is verified.
