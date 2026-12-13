# Tasks

## 1. Server routing

- [x] 1.1 In `server.mjs`, serve `public/run.html` for `/runs/<id>` and `/runs/<id>/` (`/runs/new` unchanged, deeper paths 404)
- [x] 1.2 Add server tests: `/runs/r-0012` serves the run page HTML with the nav, `/runs/new` still serves the New run page, `/runs/a/b` gives 404

## 2. Run page view logic

- [x] 2.0 In `runs-view.js`, add `MISSING = '—'` and make `nameOf` return it instead of the id. Update `test/runs-view.test.mjs`: the unknown model shows "—" in the list, and "mystery-model" is absent from the table HTML

- [x] 2.1 Create `public/run-view.js` with `runIdFromPath`, `runDetails`, `renderRun` (escaped label heading + Run/Case/Harness/Approach/Model/Status/Created) and `renderNotFound`, reusing helpers from `runs-view.js`
- [x] 2.2 Add `test/run-view.test.mjs`: field order and values for the r-0012 example, escaped label, names only (no ids), unknown catalogue id or missing value shows "—" and the id appears nowhere in the HTML, status labels, created format, not-found markup with no id echo and a link to `/`, id parsing (trailing slash, encoded chars)

## 3. Run page in the browser

- [x] 3.1 Create `public/run.html` (standard header nav, banner, content container) and `public/run.js` (load the catalogue including approaches, fetch `/api/v1/runs/<id>`, poll every 3 s, handle 404 → not found and stop, unreachable → banner and keep the last render, set the document title)
- [x] 3.2 Add styles for the run page's field list in `public/style.css`

## 4. Links and redirect

- [x] 4.1 In `runs-view.js`, make the Run id and Label cells links to `/runs/<encoded id>` (no other cell linked); update `test/runs-view.test.mjs`
- [x] 4.2 In `new-run.js`, go to `/runs/<id>` from the 201 response body (fall back to `/` if there is no id)

## 5. Docs and verification

- [x] 5.1 Update the README layout section (run page, links, redirect)
- [x] 5.2 Run `npm test`, all green
- [x] 5.3 Check against the fake runner: open the list, click an id and a label, start a run and land on its page, see the status advance, open `/runs/r-9999` and see "Run not found"

## Workflow follow-up

- Archive the change (`openspec archive run-page`) after implementation is verified
