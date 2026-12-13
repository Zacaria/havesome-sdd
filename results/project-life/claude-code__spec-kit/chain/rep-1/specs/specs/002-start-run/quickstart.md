# Quickstart: Start a run

1. `node /opt/runner/server.mjs 8000 &` then `./start.sh` → http://localhost:3000
2. `npm test` — all tests pass (unit + server against a stub runner).
3. On `/`, click **New run**: form shows Label (empty), Case "Bill splitter", Harness "Claude Code", Approach "Native plan mode", Model "Claude Opus"; "Claude Sonnet (legacy)" is never listed.
4. Switch Harness to "Codex" → Model offers only "GPT Codex", "GPT Codex Mini".
5. Label "smoke", press **Start run** → back on `/`, first row is the new run with label "smoke", status Queued.
6. Refusal: `curl -si -X POST localhost:3000/runs/new -d 'label=x&case=toy&harness=codex&approach=plan&model=claude-opus'` → 422, body contains the runner's mismatch message in `role="alert"`; no new run on the runner.
7. Stop the runner, open `/runs/new` → "Can't reach the runner" alert.
