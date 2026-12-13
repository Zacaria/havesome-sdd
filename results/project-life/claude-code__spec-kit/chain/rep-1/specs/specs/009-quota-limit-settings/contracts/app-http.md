# App HTTP contract — Ticket 9 changes

## Every page
Top bar: brand link "Run control" and a "Settings" link to `/settings`.

## GET /settings (new)
- 200: `<h1>Settings</h1>`, intro "Weekly quota limit of each harness, in %. Saved in this browser.", a `form.settings` with one `<input type="number" min="1" max="100" step="1" name="<harness id>" value="95" required>` per runner harness labelled with its display name, a "Save" button, a `#settings-status` (role="status") for "Settings saved.", and a per-field error `<p class="field-error">Enter a whole number from 1 to 100.</p>` when invalid. Script `settings-page.js` fills saved values.
- 502 when the runner is unreachable: alert "Can't reach the runner. Try again in a moment." + Try again link.
- Other methods: 405 JSON.

## GET /runs/new
Unchanged plus: hidden `<input type="hidden" name="quota_limit" value="95">`; `#quota-alert` uses the limit; `#quota-confirm` block (`<label><input type="checkbox" name="start_anyway" value="1" required> Start anyway</label>`) present only when the verdict is over/unknown (hidden + checkbox disabled otherwise, so it is never posted or required when the choice fits). "Start run" rendered disabled when the checkbox is shown; the script enables it once ticked.

## POST /runs/new
Fields as before plus `quota_limit`, `start_anyway`. Limit = parsed `quota_limit` or 95. Verdict over/unknown and `start_anyway` ≠ "1" → 422, form redisplayed (choices kept, posted limit, alert, unticked checkbox), no run created. Otherwise forwarded to the runner as before (the two new fields are not forwarded).

## POST /runs/{id}/retry
Form fields `quota_limit`, `start_anyway` (Retry form: hidden `quota_limit`, `data-harness`). Over/unknown without `start_anyway=1` → 422 run page with the alert and a retry form showing the "Start anyway" checkbox; else retried as before.
