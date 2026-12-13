# Research: See all runs

## Stack
- **Decision**: Node.js 24 built-ins only, no framework, no npm dependencies.
- **Rationale**: no internet at use time (and possibly at install time); one page; Node is already installed. A shared ES module gives server rendering + client refresh without a bundler.
- **Alternatives**: React/Vite/Next (needs npm install + build, overkill), Python stdlib server (fine, but sharing render code with the browser is easier in JS).

## How the browser reaches the runner
- **Decision**: server-side proxy/aggregation: the browser only talks to Run control (`/api/runs`); the server calls the runner.
- **Rationale**: works when the browser is not on the runner's host, lets the server join names from the catalogue, one place for error handling; runner URL configurable by `RUNNER_URL`.
- **Alternatives**: browser calls `localhost:8000` directly (CORS is open) — breaks when the browser is on another machine.

## Names (G3)
- **Decision**: fetch `/v1/cases`, `/v1/harnesses`, `/v1/models` alongside `/v1/runs` (in parallel, each request) and map id → name; fall back to the id only if the catalogue lacks it.
- **Rationale**: catalogue is small; refetching keeps it correct after runner restarts. Models list without `?harness` includes deprecated models.

## Live refresh
- **Decision**: poll `/api/runs` every 3 s; skip a tick if a request is in flight.
- **Rationale**: meets ≤ 5 s; the runner has no push channel. Runner clock can run 20× fast, so polling is the simplest correct choice.

## Dates (G4)
- **Decision**: format in UTC by hand: `${MONTHS[getUTCMonth()]} ${getUTCDate()}, ${HH}:${mm}` → `Dec 14, 08:50`; day unpadded, hours/minutes zero-padded.
- **Rationale**: independent of viewer locale/time zone and of Intl data.

## Status labels (G2)
- queued→Queued, build→Building, session→In session, verify→Verifying, done→Done, failed→Failed; unknown → raw value. Each gets a CSS class `status-<value>` (colour + label text).

## Errors
- **Decision**: `/api/runs` answers 502 `{error:"runner_unavailable", message}` if the runner is unreachable or non-2xx. Initial server render shows the banner and an empty state; client keeps the last good rows and shows the banner until a poll succeeds.

## Safety
- Labels are user-entered: HTML-escape every value rendered.
