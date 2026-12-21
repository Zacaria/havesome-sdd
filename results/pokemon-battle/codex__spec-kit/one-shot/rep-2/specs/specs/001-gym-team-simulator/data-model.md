# Data Model

- Catalog Pokémon has an original Pokédex number, PokéAPI slug, types in slot order, six base stats, sprite, and learnable move references.
- Move holds the PokéAPI slug, type, nullable power and accuracy, and damage class.
- Draft holds a team name, ordered unique species, distinct ordered moves per member, gym leader id, and battle count. The simulator receives a level for every member.
- Simulation is a simulator-owned record with id, timestamps, immutable team and opponent snapshots, status, progress, and aggregate and per-battle results. Status starts queued and can move to running, done or cancelled.
- Battle is addressed by simulation id and one-based battle number. It contains the initial leads and turn records with ordered events.
