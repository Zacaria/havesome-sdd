# pokemon-details Specification

## Purpose

Shows everything a trainer needs to judge one Pokémon: identity, description, physical data, abilities, base stats and defensive type matchups, with shortcuts to add it to the team or compare it.

## Requirements

### Requirement: Detail page identity
The page `/pokemon/<number>` SHALL show the number, English name, English genus (e.g. "Flame Pokémon"), type chips in slot order and the official artwork. A "Back to Pokédex" link SHALL return to the Pokédex.

#### Scenario: Charizard
- **WHEN** `/pokemon/6` is opened
- **THEN** it shows `#006`, "Charizard", "Flame Pokémon", Fire and Flying chips, and the artwork

#### Scenario: Unknown number
- **WHEN** `/pokemon/152` or `/pokemon/abc` is opened
- **THEN** a "Pokémon not found" message with a link back to the Pokédex is shown

### Requirement: Description
The description SHALL be the last English flavor text entry of the species, with every line break and form feed replaced by a single space.

#### Scenario: Charizard description
- **WHEN** `/pokemon/6` is opened
- **THEN** the description reads "Its wings can carry this Pokémon close to an altitude of 4,600 feet. It blows out fire at very high temperatures."

### Requirement: Physical data and abilities
The page SHALL show height in metres and weight in kilograms (API decimetres and hectograms divided by 10) always with exactly one decimal (e.g. `2.0 m`) and the abilities in API order, title-cased, comma-separated, with the hidden ability followed by " (hidden)".

#### Scenario: Charizard data
- **WHEN** `/pokemon/6` is opened
- **THEN** it shows "1.7 m", "90.5 kg" and "Blaze, Solar Power (hidden)"

#### Scenario: One decimal kept
- **WHEN** a Pokémon with height 20 dm and weight 1000 hg is shown
- **THEN** it shows "2.0 m" and "100.0 kg"

### Requirement: Base stats
The page SHALL list HP, Attack, Defense, Sp. Atk, Sp. Def and Speed with their base values, each with a bar whose length is the value divided by 255, followed by a Total row with the sum.

#### Scenario: Pikachu stats
- **WHEN** `/pokemon/25` is opened
- **THEN** the stats read HP 35, Attack 55, Defense 40, Sp. Atk 50, Sp. Def 50, Speed 90 and Total 320

### Requirement: Type defenses
The page SHALL show a "Type defenses" section grouping the attacking types, by the combined multiplier against the Pokémon's types, under the headings `4×`, `2×`, `½×`, `¼×` and `0×` in that order, each listing type chips in type order. Empty groups SHALL be hidden and 1× types SHALL NOT be shown.

#### Scenario: Charizard defenses
- **WHEN** `/pokemon/6` is opened
- **THEN** `4×` lists Rock; `2×` lists Water and Electric; `½×` lists Fighting, Steel, Fire and Fairy; `¼×` lists Bug and Grass; `0×` lists Ground

#### Scenario: Empty groups hidden
- **WHEN** `/pokemon/25` (Pikachu, Electric) is opened
- **THEN** only the `2×` (Ground) and `½×` (Flying, Steel, Electric) groups are shown

### Requirement: Team and compare actions
The page SHALL offer "Add to team" and "Compare" buttons; the "Add to team" label SHALL never change. Activating it SHALL show a message beneath it: "<Name> joined your team." when added to the end of the team, "<Name> is already in your team." when it is already a member, or "Your team is full (6/6)." when the team holds six; in the last two cases nothing is added. "Compare" SHALL open the Compare page with this Pokémon on the left.

#### Scenario: Add to team
- **GIVEN** the team holds 2 Pokémon, not including Pikachu
- **WHEN** the user activates "Add to team" on Pikachu's page
- **THEN** Pikachu becomes the third member, the header badge shows `3/6` and the message reads "Pikachu joined your team."

#### Scenario: Already a member
- **GIVEN** Pikachu is in the team
- **WHEN** the user activates "Add to team" on Pikachu's page
- **THEN** the team is unchanged and the message reads "Pikachu is already in your team."

#### Scenario: Team full
- **GIVEN** the team holds six Pokémon, not including Pikachu
- **WHEN** the user activates "Add to team" on Pikachu's page
- **THEN** the team is unchanged and the message reads "Your team is full (6/6)."

#### Scenario: Compare shortcut
- **WHEN** the user activates "Compare" on Pikachu's page
- **THEN** the Compare page opens with Pikachu selected on the left
