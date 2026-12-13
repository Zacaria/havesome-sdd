# Quickstart — Ticket 10

1. `npm test` — all tests pass (new `tests/cost.test.js`).
2. Runner at `RUNNER_URL`, `./start.sh`, open http://localhost:3000:
   - Each row has a "Cost" column after Status (e.g. r-0010 "$1.06"); unfinished runs "—".
   - Above the table "Spent this week: $X.XX" = sum of the Cost cells of runs created in the runner's quota window (`/v1/quota`).
   - When a run finishes, its cost and the total update within 2 s.
3. Open `/runs/r-0010`: "Cost $1.06" after Created. A running run shows "—", then its cost once done, without reload.
4. Stop `/v1/quota` (stub) → list still renders, line reads "Spent this week: —".
