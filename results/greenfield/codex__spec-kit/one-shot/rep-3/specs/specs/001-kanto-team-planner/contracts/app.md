# App Interfaces

- `GET /` serves the planner.
- `GET /api/catalog` returns JSON with `pokemon` and `types` arrays. Upstream failure returns 502 and a retryable error.
- `GET /media/…` serves snapshot Pokémon PNG artwork.
- Catalog, My Team, Type Chart and Compare navigation stays in the same page. Pokémon details open in a dismissible dialog.
- Team mutations update slots and summaries immediately and save the team locally.
