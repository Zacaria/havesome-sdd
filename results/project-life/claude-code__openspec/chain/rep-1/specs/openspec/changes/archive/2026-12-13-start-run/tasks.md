## 1. Pure form logic

- [x] 1.1 Add `public/new-run-view.js` with `modelsForHarness`, `optionsHtml`, `buildRunRequest`, `refusalMessage` (escape all runner strings)
- [x] 1.2 Add `test/new-run-view.test.mjs`: deprecated and other-harness models excluded, runner order kept; first option selected by default; names escaped; request body includes `protocol: 'one-shot'`; refusal message taken verbatim, fallback when absent

## 2. Server route

- [x] 2.1 In `server.mjs`, serve `public/new-run.html` for `GET/HEAD /runs/new` and `/runs/new/`
- [x] 2.2 Extend `test/server.test.mjs`: `/runs/new` returns the New run HTML; `POST /api/v1/runs` is forwarded with its body

## 3. Pages

- [x] 3.1 Add header navigation ("Runs" → `/`, "New run" → `/runs/new`, `aria-current` on the current page) to `public/index.html`
- [x] 3.2 Add `public/new-run.html`: same header/nav, alert `#alert` (`role="alert"`, hidden), form with Label, Case, Harness, Approach, Model and "Start run" (disabled until the catalogue loads)
- [x] 3.3 Add `public/new-run.js`: load catalogue (retry every 3 s with alert on failure), fill drop-downs with defaults, re-fill Model on harness change, submit flow (disable button, POST, redirect to `/` on 201, alert with runner message otherwise)
- [x] 3.4 Style nav, form and alert in `public/style.css`

## 4. Docs and verification

- [x] 4.1 Update `README.md` layout section with the new files and route
- [x] 4.2 Run `npm test`; check against the fake runner: defaults, harness change, deprecated model absent, successful start shows the run first in the list, empty label shows the runner's message and creates nothing
