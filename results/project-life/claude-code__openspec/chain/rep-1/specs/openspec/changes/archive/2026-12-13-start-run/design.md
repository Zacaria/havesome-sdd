# Design

## Context

Run control (see `openspec/specs/run-list`) is a plain Node `http` server (`server.mjs`) that serves `public/` and proxies `/api/*` to the runner, plus a client-rendered home page. Pure logic lives in browser ES modules that `node --test` imports directly. No third-party packages, no build step. The runner validates new runs (`POST /v1/runs`) and answers `400 {error, message, field}` on refusal; the proxy answers `502 runner_unreachable` with a message when the runner is down. The runner trims the label and enforces 1–60 characters.

## Goals / Non-Goals

**Goals:**
- Keep form logic (model filtering, defaults, request body, error message extraction) in a pure module that is tested without a browser.

**Non-Goals:**
- Client-side duplicate of the runner's validation rules: the runner is the single authority, so every refusal is reported in its own words.
- A router or SPA: each page is its own HTML document.

## Decisions

1. **Separate HTML page `public/new-run.html`, served at `/runs/new`.** `serveStatic` gets a small route table mapping `/runs/new` (and `/runs/new/`) to `new-run.html`. Every asset link in pages is absolute (`/style.css`, `/new-run.js`) so the nested path resolves. *Alternative:* hash routing inside `index.html`. Rejected: the PO specified the `/runs/new` path, and separate pages keep the list's polling script off the form.
2. **Header navigation in both pages.** `<nav>` with "Runs" (`/`) and "New run" (`/runs/new`); the current page's link gets `aria-current="page"`. Static markup, duplicated in two small HTML files rather than injected by JS, so it shows even when scripts fail.
3. **Pure module `public/new-run-view.js`.** Exports:
   - `modelsForHarness(models, harnessId)` → active models of that harness, runner order.
   - `optionsHtml(items, selectedId)` → escaped `<option>` list (reuses `escapeHtml` from `runs-view.js`); selects the first item when `selectedId` is absent.
   - `buildRunRequest({label, case, harness, approach, model})` → `{label, config: {case, harness, approach, model, protocol: 'one-shot'}}`. The label is sent as typed; the runner trims.
   - `refusalMessage(status, body)` → `body.message` when the error body has one, else a generic "The runner refused the run (HTTP n)."
4. **No client-side label validation.** No `required`/`maxlength` attributes: an empty or too-long label goes to the runner, which refuses with its message, shown in the alert. This keeps one source of truth and meets "tell me why" uniformly. *Alternative:* HTML5 validation. Rejected: browser tooltips would replace the runner's wording, and the rule could drift from the runner's.
5. **Submit flow (`public/new-run.js`).** On submit: prevent default, hide the alert, disable the button, `POST /api/v1/runs` with JSON. `201` → `location.assign('/')` (the list fetches on load, newest first, so the run is the first row). Otherwise → show `refusalMessage` in `#alert` (`role="alert"`), re-enable the button, keep the fields. A network failure (fetch throws) shows "Cannot reach Run control." 
6. **Catalogue load.** Fetch cases, harnesses, approaches and models in parallel. On failure show "Cannot reach the runner. Retrying…" in the alert, keep "Start run" disabled and retry every 3 s. Changing Harness re-renders Model with `modelsForHarness` and the first entry selected.

## Risks / Trade-offs

- [A harness with no active model leaves Model empty] → The runner then refuses with `invalid_model` and its message is shown; acceptable for a catalogue misconfiguration.
- [Catalogue loaded once; a model deprecated after page load is still offered] → The runner refuses with `model_deprecated` and its message is shown.
