# Web Contract

- `/` opens the team builder. `/history` lists simulator runs. `/runs/:id` opens a specific run, and the `battle` query parameter selects a finished battle.
- `/api/catalog/pokemon` returns the frozen list with limit 151. `/api/catalog/pokemon/:id` and `/api/catalog/move/:slug` relay records. Local artwork is relayed from `/media/sprites/pokemon/`.
- `/api/opponents`, `/api/simulations`, `/api/simulations/:id`, and `/api/simulations/:id/battles/:n` relay read requests to corresponding simulator `/v1/` routes. POST to the collection starts a run with `{team,opponent,battles}`.
- Relay upstream errors with their HTTP status. Show a recoverable error for service outages and a return link for missing runs.
