# Quickstart: Follow a run live

1. `npm test` — all tests pass (formats, timeline rows, routes).
2. Start the fake runner: `node /opt/runner/server.mjs 8000`; start the app: `./start.sh`.
3. Open http://localhost:3000, start a run → its page shows the timeline: Queued "in progress", others "Waiting".
4. Without reloading, watch phases move (≈2 s refresh): ended phases get `HH:MM:SS` + `30s` / `1m 00s` style durations.
5. At Done/Failed: the page stops polling (no more `/api/runs/{id}` requests in devtools). A failed run shows "Failed" on its phase, nothing after, and "Reason: …".
6. Open a finished run directly: final timeline, no polling.
7. The list updates every 2 s. Stop the runner → banner, last values stay; restart → resumes.
See contracts/app-http.md for the markup.
