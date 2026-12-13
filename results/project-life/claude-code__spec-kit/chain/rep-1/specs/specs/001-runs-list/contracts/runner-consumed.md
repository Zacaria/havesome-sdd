# Runner routes consumed (see /opt/runner/API.md)
- `GET /v1/runs` → `{ runs: Run[] }`, newest first
- `GET /v1/cases` → `{ cases: [{id,name,…}] }`
- `GET /v1/harnesses` → `{ harnesses: [{id,name}] }`
- `GET /v1/models` → `{ models: [{id,name,harness,status,…}] }`
Any network error or non-2xx on these → treated as "runner unavailable".
