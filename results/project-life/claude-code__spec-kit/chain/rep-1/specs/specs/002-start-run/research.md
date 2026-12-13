# Research: Start a run

## R1 — Form submission: plain HTML form POST through the app server
- **Decision**: `<form method="post" action="/runs/new">`; the app server calls the runner (`POST /v1/runs`) and answers `303 See Other → /` on success, or re-renders the form on refusal.
- **Rationale**: works without JS (FR-010), keeps runner URL server-side like ticket 1, Post/Redirect/Get avoids re-submit on reload, landing on `/` shows the new run first (R2.4).
- **Alternatives**: browser `fetch` to the runner directly (CORS is open) — rejected: needs JS, duplicates runner URL config in the browser.

## R2 — Model choices per harness
- **Decision**: server renders only active models of the selected harness; the full active catalogue is embedded as JSON (`<script type="application/json" id="models-data">`) so `new-run-page.js` rebuilds the options on harness change, selecting the first.
- **Rationale**: R2.2 (deprecated never offered) + FR-003; no extra runner call on change.
- **Alternatives**: `GET /v1/models?harness=` on change — extra round trip, more failure modes.

## R3 — Defaults (R2.3)
- **Decision**: first case, first harness, first approach in runner list order; model = first active model of the selected harness. On re-render after a refusal, each submitted value is kept if it is among the offered options; otherwise that select falls back to its default (the alert explains the refusal). The label is always kept.

## R4 — Refusals (R2.5)
- **Decision**: any runner `4xx` → re-render form, HTTP status 422 (400 code passed through as `error` attribute only), alert with runner's `message` verbatim (escaped), values kept. Network error / non-JSON / 5xx → status 502, alert "Can't reach the runner. The run was not started.".
- **Rationale**: PO wants the runner's message as is; nothing is created on the runner when it refuses.

## R5 — Double submit
- **Decision**: browser script disables the "Start run" button on first submit. Server-side idempotency not added (runner has no idempotency key) — acceptable for an internal tool.

## R6 — Label limits
- **Decision**: `required maxlength="60"` on the input (browser check); otherwise the runner's `invalid_label` message is shown. Label is sent as typed (no trimming) so the runner decides.

## R7 — Catalogue unavailable on GET /runs/new
- **Decision**: page shows the alert "Can't reach the runner. Try again in a moment." with a link back to the list and a "Try again" link to `/runs/new`; no form (avoid empty selects).

## R8 — Quota
- **Decision**: out of scope (PO: no preference). Not checked or shown.
