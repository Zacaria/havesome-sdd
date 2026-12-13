# Data Model: Ticket 9

## QuotaLimits (browser)
- Storage key `run-control.quota-limits`, JSON object `{ [harnessId]: number }`.
- Valid value: integer 1–100. Invalid/missing entries → `DEFAULT_LIMIT_PCT` = 95.
- Unreadable/corrupt storage → `{}` (all defaults). Save writes the whole object (all listed harnesses).

## Limit input (form field / settings field)
- `parseLimit(text)`: trimmed string of digits only, value 1–100 → number; else `null`.
- Error text: "Enter a whole number from 1 to 100."

## QuotaCheck (changed from Ticket 8)
- `checkQuota(harnessQuota, runPct, limit = 95)` → `{ projected, limit, verdict }`, verdict `fits` (projected ≤ limit) | `over` | `unknown`.
- `needsConfirm = verdict !== 'fits'`.
- Alert texts: over → "This run would take <Harness> over <limit> % of its weekly quota."; unknown → "The weekly quota usage of <Harness> is unknown."

## Submission fields (added)
- `quota_limit`: limit of the chosen/retried harness (string); invalid/missing → 95.
- `start_anyway`: `"1"` when the "Start anyway" box is ticked.
