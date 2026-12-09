# Data Model

- Pokémon has a unique ID from 1 through 151, a display name, one or two ordered types, six named stats, height in decimeters, weight in hectograms, abilities, and an artwork URL.
- Type has a name and named incoming and outgoing damage relation lists.
- Team is an ordered, browser-persisted array of up to six unique Pokémon IDs.
- The weakness count for an attacking type is the number of team members whose product of incoming multipliers exceeds one.
- Comparison holds up to two independently selected Pokémon IDs.
