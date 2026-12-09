# Data Model

## PokemonSummary (list item, `/api/pokemon`)
| Field | Type | Notes |
|---|---|---|
| id | int 1–151 | Pokédex number |
| name | string | English display name |
| slug | string | API name (e.g. `mr-mime`) for search |
| types | string[1..2] | type slugs, slot order |
| image | string | `/media/sprites/pokemon/other/official-artwork/{id}.png` |
| sprite | string | `/media/sprites/pokemon/{id}.png` (small fallback) |
| stats | {hp, attack, defense, spAtk, spDef, speed} | base stats |
| total | int | sum of stats |

## PokemonDetail (`/api/pokemon/{id}`) = PokemonSummary +
| Field | Type | Notes |
|---|---|---|
| genus | string | e.g. "Flame Pokémon" |
| flavor | string | normalised English flavour text |
| height | number | metres |
| weight | number | kilograms |
| abilities | {name, hidden}[] | |

## Type (`/api/types`)
| Field | Type | Notes |
|---|---|---|
| id | int | PokéAPI type id (Electric = 13) |
| name | string | slug |
| label | string | capitalised |
| doubleTo / halfTo / noneTo | string[] | attacking relations |
| doubleFrom / halfFrom / noneFrom | string[] | defending relations |

## Team (client, localStorage `kanto-team-v1`)
- `name`: string, 1–40 chars, default "My team".
- `members`: int[] with 0–6 entries, unique, each 1–151, in insertion order.
- Transitions: `add(id)` is rejected if the team is full (`full`) or the species is already present (`duplicate`). `remove(id)` and `rename(name)` are also supported.

## TeamAnalysis (derived, pure)
- `rows[attackType]` = { multipliers: number[] (per member), weak, resist, threat: bool }
- `majorThreats`: attack types where `weak >= 2 && weak > resist`
- `notCovered`: defending types that no member type hits ×2
