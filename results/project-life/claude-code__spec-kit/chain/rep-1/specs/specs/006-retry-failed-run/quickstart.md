# Quickstart: Retry a failed run

1. `npm test` — all tests pass offline.
2. Start the fake runner (`node /opt/runner/server.mjs 8000`) and `./start.sh`.
3. Open `/`: runs with attempt > 1 show "(attempt N)" after their label.
4. Open a failed run never retried: under "Reason: …" there is a "Retry" button. Press it → you land on `/runs/<new id>`, same label/case/harness/approach/model, status Queued, with "Retry of <old id>" linking back.
5. Go back to the old run (reload): "Retried as <new id>" instead of the button.
6. Submit the retry form of the old run again (e.g. a stale tab): the runner's "already retried" message shows in an alert, and the page shows "Retried as <new id>".
7. Stop the runner and press Retry on a failed run: alert "Can't reach the runner. The run was not retried."
