# Research: A page per run

## R1 — Where the run comes from
- Decision: `GET /v1/runs/{id}` on the runner, plus the catalogue (cases, harnesses, approaches, models) for names.
- Rationale: the runner exposes it (404 when unknown); no need to load the whole list.
- Alternatives: filter `GET /v1/runs` — more data, and no clean "not found".

## R2 — Live status
- Decision: the page polls `GET /api/runs/<id>` every 3 s (same period and banner as the list), and when the tab becomes visible again.
- Rationale: PO had no preference; consistency with the list, and a just-started run moves through phases within seconds.
- Alternatives: static page (status goes stale right after starting a run); SSE (more machinery than the rest of the app).

## R3 — Runner down on first load
- Decision: 200 page with the "Can't reach the runner. Retrying…" banner and an empty details block; the script fills it in when the runner answers (heading shows the id until then).
- Rationale: same behaviour as the list (ticket 1).

## R4 — Unknown run
- Decision: 404 HTML page, heading "Run not found", link "Runs" to `/`. If a polled run disappears (runner restart), the page switches to the same message.

## R5 — Redirect after start
- Decision: `303 See Other` to `/runs/<encodeURIComponent(id)>` using the id in the runner's 201 body; falls back to `/` if the body has no id.

## R6 — Links in the list
- Decision: wrap the id (`<code>`) and the label in `<a href="/runs/<id>">`; other cells unchanged. The list's live refresh re-renders through the same function, so links persist.

## R7 — Route matching
- Decision: `/runs/new` is matched first; `/runs/<id>` matches exactly one non-empty path segment (decoded); anything deeper is 404.
