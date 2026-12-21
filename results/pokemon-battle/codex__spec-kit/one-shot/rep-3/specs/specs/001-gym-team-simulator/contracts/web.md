# Web Contract

- `GET /api/pokemon` returns the ordered original species catalog with IDs and slugs.
- `GET /api/pokemon/:id` returns a species with types, stats and hydrated eligible moves.
- `GET /media/…` serves artwork from the frozen catalog.
- `/api/opponents` and `/api/simulations` with run and battle subpaths use the corresponding simulator REST bodies and status codes. See `/opt/simulator/API.md`.
- The browser provides a builder, history list, and direct hash routes for simulations and individual battles.
