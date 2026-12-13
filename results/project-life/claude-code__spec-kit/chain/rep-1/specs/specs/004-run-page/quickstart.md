# Quickstart: A page per run

1. `npm test` — all tests pass.
2. Start the fake runner (port 8000) and `./start.sh`; open http://localhost:3000.
3. Click a run's label (or id) → `/runs/<id>`: heading = label; captions Run, Case, Harness, Approach, Model, Status, Created; nothing else. Clicking other cells of the row does nothing.
4. "New run" → fill → "Start run" → lands on `/runs/<new id>`, status Queued; within seconds the status moves (Building, …) without reload.
5. Open `/runs/nope` → "Run not found" with a "Runs" link.
6. Stop the runner with a run page open → banner "Can't reach the runner. Retrying…", values kept; restart → banner hides.
