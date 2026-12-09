# Data Model

| Field | Definition |
|---|---|
| Pokémon.id | Integer national number from 1 to 151, unique |
| Pokémon.name | Nonempty display name |
| Pokémon.types | One or two standard type names in slot order |
| Pokémon.stats | Six numeric base stat values in canonical API order |
| Pokémon.abilities | List of ability names |
| Pokémon.height | Height in meters |
| Pokémon.weight | Weight in kilograms |
| Pokémon.artwork | Same-origin media path or null |
| Type.name | One of the 18 standard type names |
| Type.relations | Six lists of type names, covering zero, half and double in both directions |
| Team.members | Ordered list of zero to six unique, valid Pokémon IDs |
| Exposure.count | Count of members with incoming multiplier greater than one |
| Exposure.members | Affected members with their damage multipliers |
