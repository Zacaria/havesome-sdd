# Start run contract

- `GET /runs/new` serves the New run form.
- `GET /api/run-options` fetches the four runner catalogs and returns
  `{ cases, harnesses, approaches, models }`. Catalog failure returns 502.
- `POST /api/runs` accepts JSON with `label` and `config` containing
  `case`, `harness`, `approach`, and `model`. The app adds
  `config.protocol: "one-shot"` before forwarding to `POST /v1/runs`.
- On acceptance the proxy returns success and the browser navigates to `/`,
  which reloads the runner's list. A runner refusal retains its HTTP status
  and message. A network failure returns 502 with an unconfirmed outcome.
