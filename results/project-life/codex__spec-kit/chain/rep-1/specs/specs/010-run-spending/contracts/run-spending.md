# Run Spending Contracts

- GET /api/run-models returns an object with the runner's models array.
- GET /api/quota-window returns an object with the runner's window unchanged.
- Unavailable upstream reads return HTTP 502. Existing run and quota endpoints retain their contracts.
- List and detail format available costs as USD with two decimal places. Unavailable costs display an em dash. The weekly summary labels partial totals and displays an em dash when the window is unavailable.
