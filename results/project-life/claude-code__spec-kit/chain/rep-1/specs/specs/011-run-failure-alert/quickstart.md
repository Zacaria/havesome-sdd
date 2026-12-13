# Quickstart: Alert when a run fails (Ticket 11)

1. `npm test` — all tests pass (incl. `tests/failure-alerts.test.js`).
2. Start the runner (default `http://localhost:8000`) and `./start.sh`; open http://localhost:3000.
3. Start a run (New run), then go to Settings (or any other page).
4. When the run fails on the runner, within ~5 s an alert appears bottom-right: `r-00NN "<label>" failed: <reason>`, with "Open run" and "Dismiss".
5. Navigate to another page: the alert is still there. Click "Open run": the run's page opens, the alert is still shown (R11.3).
6. Click "Dismiss": it disappears; reload / navigate — it does not come back. In a second tab it disappears too.
7. Runs that were already failed when you first opened the app never alert.
8. Stop the runner: no alert appears or disappears; restart it and alerts resume.
