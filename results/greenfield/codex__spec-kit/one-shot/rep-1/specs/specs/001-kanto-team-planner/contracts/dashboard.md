# Dashboard Contract

- `GET /` serves the app. Each primary navigation item opens its corresponding view.
- `GET /api/catalog` returns JSON with `pokemon` and `types` arrays. A temporarily unavailable upstream returns a retryable 503.
- `GET /art/:id.png` serves local art for Pokédex IDs 1–151.
- Add and remove actions update the displayed team and defensive summary immediately.
