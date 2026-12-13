# Quickstart: Don't burn the weekly quota

1. `npm test` — all tests pass (tests/quota.test.js covers the check; server tests cover page, POST and Retry).
2. Start the fake runner (`node /opt/runner/server.mjs 8000`) and `./start.sh`.
3. `curl -X POST localhost:8000/_admin/reset -d '{"speed":0}'`, then open http://localhost:3000/runs/new:
   - Claude Code chosen → "Claude Code: 88.6 % of the weekly quota used" under the Estimate; with a costly case/model the alert "This run would take Claude Code over 90 % of its weekly quota." shows and "Start run" is disabled.
   - Pick Codex → "Codex: 41.0 % of the weekly quota used", alert gone, button enabled.
4. `curl -X POST localhost:8000/_admin/quota -H 'content-type: application/json' -d '{"harness":"codex","used_pct":95}'` and post the form for Codex → 422, no run created.
5. Stop the runner's quota (or point RUNNER_URL at a stub without `/v1/quota`) → line says "weekly quota usage unknown", start blocked.
