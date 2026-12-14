# Live Runs Contract

- `GET /api/runs/{id}` provides the detail snapshot and phase timestamps. Optional `X-Runner-Time` and `X-Runner-Speed` response headers describe the simulator clock for active elapsed time. A 404 ends detail polling and displays the missing-run message.
- `GET /api/runs` provides the list snapshot. The list preserves newest-first ordering and its manual refresh action.
- Both views retry transient errors automatically and retain their most recent successful content.
