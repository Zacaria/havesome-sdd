## 1. Pure helpers

- [x] 1.1 Add `formatTokens`, `formatDollars`, `estimateRun`, `modelDetailsHtml` and `estimateHtml` to `public/new-run-view.js`
- [x] 1.2 Add tests in `test/new-run-view.test.mjs`: 200000 → "200K", 1000000 → "1M", 1500000 → "1.5M"; Opus details lines; Bill splitter on Opus → "$1.95" and "0.44 %"; no cached price; "unknown" for missing price, quota rate, context window and typical tokens; HTML escaping

## 2. Page

- [x] 2.1 Add the "Model" and "Estimate" sections (hidden by default) under the form in `public/new-run.html`, with light styling in `public/style.css`
- [x] 2.2 In `public/new-run.js`, keep the cases list, render both sections after the catalogue loads, and re-render on case, harness and model changes; hide both when no model is selected

## 3. Docs and checks

- [x] 3.1 Update the README layout notes for `new-run-view.js`
- [x] 3.2 Run `npm test`, then run the app against the fake runner and check the defaults (Bill splitter + Claude Opus → $1.95 / 0.44 %) and the updates on case, harness and model changes
