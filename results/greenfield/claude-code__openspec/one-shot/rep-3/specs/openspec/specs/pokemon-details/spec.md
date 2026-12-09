# pokemon-details Specification

## Purpose

Gives trainers everything they need to judge one Pokémon — identity, description, physical data, abilities, base stats and type defenses — and the entry points to add it to the team or compare it.

## Requirements

### Requirement: Detail page addressing
The detail page SHALL be served at `/pokemon/<slug>`, where `<slug>` is the API name (e.g. `pikachu`, `mr-mime`, `nidoran-f`). `/pokemon/<number>` for 1–151 SHALL redirect to the slug URL. Any other slug SHALL show "Pokémon not found" with a link back to the Pokédex.

#### Scenario: Slug route
- **WHEN** the user opens `/pokemon/mr-mime`
- **THEN** the detail page for `Mr. Mime` (#122) is shown

#### Scenario: Number route
- **WHEN** the user opens `/pokemon/25`
- **THEN** the URL becomes `/pokemon/pikachu` and the Pikachu page is shown

#### Scenario: Unknown slug
- **WHEN** the user opens `/pokemon/mewtwoo`
- **THEN** "Pokémon not found" and a link to the Pokédex are shown

### Requirement: Identity and description
The page SHALL show a "Back to Pokédex" link, the official artwork, the number (`#006`), the display name, the English genus (e.g. `Flame Pokémon`), type chips in slot order, and a description: the last English Pokédex flavor text of the species with line breaks and control characters collapsed into single spaces.

#### Scenario: Charizard identity
- **WHEN** the user opens `/pokemon/charizard`
- **THEN** the page shows `#006`, `Charizard`, `Flame Pokémon`, chips Fire and Flying, and the description "Its wings can carry this Pokémon close to an altitude of 4,600 feet. It blows out fire at very high temperatures."

### Requirement: Physical data and abilities
The page SHALL show height in metres and weight in kilograms with one decimal (API decimetres and hectograms divided by 10), and the abilities in slot order with English-capitalised names, the hidden ability marked `(hidden)`.

#### Scenario: Charizard data
- **WHEN** the user opens `/pokemon/charizard`
- **THEN** height `1.7 m`, weight `90.5 kg` and abilities `Blaze, Solar Power (hidden)` are shown

### Requirement: Base stats
The page SHALL show the six base stats labelled HP, Attack, Defense, Sp. Atk, Sp. Def, Speed, each with its value and a proportional bar, followed by the Total (sum of the six).

#### Scenario: Pikachu stats
- **WHEN** the user opens `/pokemon/pikachu`
- **THEN** HP 35, Attack 55, Defense 40, Sp. Atk 50, Sp. Def 50, Speed 90 and Total 320 are shown

### Requirement: Type defenses
The page SHALL show, for every attacking type, the damage multiplier against this Pokémon (product of the multipliers against each of its types), grouped by multiplier in the order 4×, 2×, 1×, ½×, ¼×, 0×. Empty groups SHALL be omitted. Each group SHALL list the attacking types as chips in type order.

#### Scenario: Charizard defenses
- **WHEN** the user opens `/pokemon/charizard`
- **THEN** the 4× group contains Rock, the 2× group contains Water and Electric, the ¼× group contains Bug and Grass, and the 0× group contains Ground

### Requirement: Add to team action
The page SHALL show an "Add to team" button. If the Pokémon is already in the team the button SHALL read "Remove from team" and remove it when clicked. If the team already has 6 members and this Pokémon is not one of them, the button SHALL read "Team full" and be disabled.

#### Scenario: Add
- **WHEN** the team has 2 members and the user clicks "Add to team" on Pikachu
- **THEN** Pikachu becomes the third member, the header shows `3/6` and the button reads "Remove from team"

#### Scenario: Team full
- **WHEN** the team has 6 members not including Mew and the user opens `/pokemon/mew`
- **THEN** the button reads "Team full" and is disabled

### Requirement: Compare action
The page SHALL show a "Compare" button that opens `/compare?left=<slug>` for this Pokémon.

#### Scenario: Compare from detail
- **WHEN** the user clicks "Compare" on the Pikachu page
- **THEN** the app navigates to `/compare?left=pikachu`
