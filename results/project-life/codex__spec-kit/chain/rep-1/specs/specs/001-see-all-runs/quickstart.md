# Quickstart

1. Run `/app/start.sh` with the local runner available.
2. Open `http://localhost:3000`.
3. Compare the rows against `GET http://localhost:8000/v1/runs`. Check creation order and all six visible fields.
4. With an empty runner response, check the empty state. With the runner unavailable, check the error, then retry after recovery.
