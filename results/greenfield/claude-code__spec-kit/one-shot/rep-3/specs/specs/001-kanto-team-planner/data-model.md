# Data Model

## PokemonSummary (bundle)
| Field | Type | Notes |
|---|---|---|
| id | int 1–151 | National Dex number, unique |
| name | string | English display name |
| slug | string | API name (e.g. `mr-mime`) |
| types | string[1..2] | slot order, modern typings |
| stats | {hp, attack, defense, special-attack, special-defense, speed} | base stats |
| image | string | `/media/.../official-artwork/{id}.png` |
| sprite | string | fallback small sprite |

## PokemonDetail = PokemonSummary +
genus (string), height_m (number, dm/10), weight_kg (number, hg/10), abilities ([{name, hidden}]), description (English flavor text, prefer red/blue/yellow, whitespace normalised).

## TypeInfo (bundle)
name, id, relations: {double_damage_to, half_damage_to, no_damage_to, double_damage_from, half_damage_from, no_damage_from} (string[]).

## Team (localStorage `kanto-team`)
| Field | Rule |
|---|---|
| name | string, default "My team", trimmed, max 40 chars |
| ids | int[] — unique, each 1–151, length ≤ 6, insertion order |
Transitions: add(id) → refused if full (`full`) or present (`duplicate`); remove(id); rename(name); replace(ids) via share link (sanitised).

## TeamAnalysis (derived)
rows: per attacking type (18, canonical order) → {type, multipliers: number[] per member, weak: count(m>1), resist: count(m<1)}
majorThreats: rows where weak ≥ 2 AND weak > resist
notCovered: types not in ∪ double_damage_to of all member types
