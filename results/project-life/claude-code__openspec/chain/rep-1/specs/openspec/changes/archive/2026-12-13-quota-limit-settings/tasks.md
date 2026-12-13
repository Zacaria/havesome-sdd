# Tasks

## 1. Limits model

- [x] 1.1 Create `public/settings-view.js` with `DEFAULT_QUOTA_LIMIT` (95), `parseLimits`, `limitFor`, `validateLimit` (0–100, decimals, message "Enter a number between 0 and 100."), `settingsFormHtml` and the guarded `loadLimits`/`saveLimits` localStorage wrappers; verify with new `test/settings-view.test.mjs` (default 95, saved value, corrupted JSON, bounds 0/100, empty/120/-1/"abc" rejected, labels "<name> limit (%)" in catalogue order)
- [x] 1.2 Make `projectQuota` take a `limit` and `quotaBlockMessage` take the limit to print; remove `QUOTA_LIMIT`; update `test/quota-view.test.mjs` (95 default scenarios, exactly-at-limit allowed, 80 and 92.5 in the message)

## 2. Settings page

- [x] 2.1 Add `public/settings.html` + `public/settings.js` (catalogue load with "Cannot reach the runner. Retrying…" retry, fields prefilled from saved limits, all-or-nothing Save, per-field errors, "Settings saved." status); serve `/settings` and `/settings/` in `server.mjs`; verify with a `test/server.test.mjs` case that `/settings` returns the page
- [x] 2.2 Add the "Settings" link after "New run" in the nav of `index.html`, `new-run.html`, `run.html`, `compare.html` and `settings.html` (current page on Settings); verify by grepping that every page's nav has the three links

## 3. Warn-and-confirm guard

- [x] 3.1 New run page: add the hidden "Start anyway" checkbox under `#quota-alert`; compute the guard with the harness's current limit; enable "Start run" only when there is no alert or the checkbox is ticked; untick when the alert text changes; keep the on-start re-check; verify manually against the fake runner (`POST /_admin/quota`) for the over-limit, exactly-at-limit, switch-harness and confirm-and-start scenarios
- [x] 3.2 Run page Retry: use the harness's limit, ask `window.confirm("<alert> Retry anyway?")` when over the limit or unknown, retry on OK, show the alert on Cancel; verify manually with a failed run over the limit (OK and Cancel)

## 4. Verification

- [x] 4.1 Run `npm test` and confirm all tests pass; update README layout notes for the new files
