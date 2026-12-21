# Data Model

- `Species.id` is a unique national Pokédex number in 1–151. `Species.types` preserves slot order and `Species.stats` contains all six base stats. `Species.moves` contains moves with any `red-blue` learn method.
- `Move.name` is the PokéAPI slug. `Move.type`, `Move.power`, `Move.accuracy` and `Move.damage_class` are the frozen values. Power and accuracy permit null.
- `Team.name` is 1–20 characters on submission. `Team.members` holds 1–6 unique species in lead order on submission. `Member.level` defaults to 50. `Member.moves` holds 1–4 distinct eligible moves in selection order on submission.
- `Simulation.opponent` is a gym leader ID. `Simulation.battles` is an integer from 1–100, default 20. `Simulation.status` is queued, running, done or cancelled. `Simulation.progress` reports finished and total. `Simulation.results` contains wins, losses, draws and ordered battle summaries.
- `Battle.log` consists of ordered turns and ordered events within each turn. The starting matchup includes the opening HP for both leads.
