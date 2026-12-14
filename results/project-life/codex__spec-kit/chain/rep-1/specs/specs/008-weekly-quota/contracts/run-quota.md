# HTTP Contract — Weekly Harness Quota

- `GET /api/run-quota` returns the runner's quota entries as `{ "harnesses": [{ "harness": "codex", "used_pct": 41, "pending_pct": 0 }] }` with no caching. A null pending estimate indicates unavailable data. An unavailable snapshot returns HTTP 503 with a message.
- `POST /api/runs` retains its existing body. The server loads case and model inputs and checks a fresh quota snapshot before forwarding. A quota projection above 90% returns HTTP 409 with `error: "quota_limit"`. A missing input to the calculation returns HTTP 503 with `error: "quota_unavailable"`. Both return a human-readable `message`. A quota refusal never forwards the start.
