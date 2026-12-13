# Quickstart: See all runs

Prereqs: runner on `http://localhost:8000` (`curl localhost:8000/_admin/clock`).

1. `/app/start.sh` → server on http://localhost:3000.
2. `npm test` (in /app) → all unit + stub-runner tests pass.
3. Reset runner: `curl -XPOST localhost:8000/_admin/reset -d '{"speed":0}'`; open http://localhost:3000:
   11 rows, first `r-0011` "Security plan" · Advisory audit · Claude Code · Claude Opus · Dec 14, 08:50 · Done; last `r-0001` · Dec 9, 09:00.
4. Create a run: `curl -XPOST localhost:8000/v1/runs -H 'content-type: application/json' -d '{"label":"x","config":{"case":"toy","harness":"codex","approach":"plan","model":"gpt-codex"}}'` → within 5 s it appears on top as "Queued"; `curl -XPOST localhost:8000/_admin/advance -d '{"seconds":60}'` → becomes "Building"/"In session" without reload.
5. Run with `RUNNER_URL=http://localhost:9` → page shows the "Can't reach the runner" banner, no crash.
