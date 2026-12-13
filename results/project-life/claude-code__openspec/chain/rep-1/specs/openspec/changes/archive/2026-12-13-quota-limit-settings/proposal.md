# Proposal

## Why

The fixed 90 % wall from the weekly quota guard (ticket 8) got in the way more than it helped: some weeks the team wants to use the quota to the end, other weeks it wants to keep a margin. The limit needs to be adjustable per harness, and going over it should be a warning the user can knowingly override, not a hard refusal.

## What Changes

- New **Settings** page at `/settings`, reachable from a "Settings" link in the header navigation of every page (next to "Runs" and "New run"). It shows one number field per catalogue harness ("Claude Code limit (%)", "Codex limit (%)", …), defaulting to 95, and one "Save" button. Limits are saved in the browser and survive a reload.
- The weekly quota guard uses the harness's configured limit instead of the fixed 90. The default for a harness that was never set is **95**. **BREAKING** for users relying on the 90 % default.
- **BREAKING**: Going over the limit, or being unable to check the quota, no longer forbids the run. The New run page keeps showing the alert (with the configured limit in the text) and adds a "Start anyway" checkbox. "Start run" stays disabled until the checkbox is ticked.
- The fresh check made when "Start run" is pressed still runs. A run that is over the limit is created only if the user ticked "Start anyway" for the warning that is currently shown.
- Retry on the run page warns the same way: it asks for confirmation in a dialog and retries only if the user confirms.
- The "Weekly quota" usage lines are unchanged and don't show the limit.

## Capabilities

### New Capabilities
- `run-settings`: Settings page holding per-harness weekly quota limits, stored in the browser.

### Modified Capabilities
- `run-quota`: the limit comes from Settings (default 95), and over-limit or unknown runs and retries become warn-and-confirm instead of blocked.
- `run-start`: the header navigation gains a "Settings" link.
- `run-detail`: the run page's shared navigation includes "Settings".

## Impact

- `public/settings.html`, `public/settings.js`, `public/settings-view.js` (new); `server.mjs` serves `/settings`.
- `public/new-run-view.js` (limit is no longer a constant), `public/new-run.js`/`new-run.html` ("Start anyway" checkbox), `public/run.js` (retry confirmation).
- Every page's `<nav>` (`index.html`, `new-run.html`, `run.html`, `compare.html`).
- Tests: `test/quota-view.test.mjs`, a new settings test, `test/server.test.mjs`.
- No runner API change: the runner has no settings endpoint, so the limits live in the browser's localStorage.
