# Run Detail Contract

- `GET /runs/{id}` serves the run detail page. `/runs/new` serves the creation form.
- `GET /api/runs/{id}` proxies the runner detail endpoint and returns a run object on success, 404 for a missing ID, or 502 for an unavailable runner.
- Successful `POST /api/runs` returns the created ID with the success flag. The form navigates to the encoded detail URL. Existing runner refusal responses continue to display on the form.
