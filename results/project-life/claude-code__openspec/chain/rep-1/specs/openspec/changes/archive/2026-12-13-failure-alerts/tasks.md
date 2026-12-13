# Tasks

## 1. Pure logic

- [x] 1.1 Create `public/failure-alerts-view.js` with the storage key, `parseState`, `updateState`, `dismiss`, `alertText` and `alertsHtml` (escaped) per design.md
- [x] 1.2 Add `test/failure-alerts-view.test.mjs`: first-seen failed runs don't alert; not-failed → failed alerts once; failed retry alerts; newest first; dismiss never returns; unlisted ids dropped; reused id with different `created_at` doesn't alert; text formats incl. missing label/reason; HTML escaping and Open run link; corrupt state

## 2. Page wiring

- [x] 2.1 Create `public/failure-alerts.js`: poll `/api/v1/runs` every 2 s, update and save state, render into `#failure-alerts`, handle Dismiss clicks and `storage` events, ignore runner errors
- [x] 2.2 Add `<div id="failure-alerts">` at the top of `<main>` and the script tag to index, run, new-run, compare and settings pages
- [x] 2.3 Add `.failure-alert` styles in `public/style.css`

## 3. Docs and verification

- [x] 3.1 Document the alerts in README.md
- [x] 3.2 Run `npm test`; check in the browser against the fake runner that a failing run alerts on another page, survives reload and stays dismissed
