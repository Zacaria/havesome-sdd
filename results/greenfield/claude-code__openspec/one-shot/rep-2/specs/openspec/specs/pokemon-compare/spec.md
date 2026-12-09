# pokemon-compare Specification

## Purpose

Lets trainers put two Pokémon side by side and see which one has the stronger base stats, stat by stat and in total.

## Requirements

### Requirement: Choosing two Pokémon
The Compare page (`/compare`) SHALL offer a "Left Pokémon" and a "Right Pokémon" selector listing all 151 Pokémon by number and name. The selection SHALL be reflected in the URL (`/compare?left=<n>&right=<n>`) so that opening that URL restores it. Each chosen side SHALL show the artwork, number, name and type chips.

#### Scenario: Pre-selected from URL
- **WHEN** `/compare?left=25&right=26` is opened
- **THEN** Pikachu is selected on the left and Raichu on the right

#### Scenario: Nothing selected
- **WHEN** `/compare` is opened without parameters
- **THEN** both selectors show a "Choose a Pokémon" placeholder and a prompt asks to pick two Pokémon instead of the stats table

### Requirement: Stat comparison table
When both sides are chosen, a "Base stats" table SHALL list HP, Attack, Defense, Sp. Atk, Sp. Def, Speed and then Total, with both values per row. In each row the higher value SHALL be highlighted and followed by the difference (e.g. `+25`); equal values SHALL get no highlight and no difference.

#### Scenario: Pikachu vs Raichu
- **WHEN** Pikachu is on the left and Raichu on the right
- **THEN** the HP row shows 35 and 60, with 60 highlighted and followed by `+25`

#### Scenario: Equal values
- **WHEN** the same Pokémon is chosen on both sides
- **THEN** no value is highlighted and no difference is shown

### Requirement: Verdict line
Above the table, a verdict line SHALL read "<Name> has the higher total (+<difference>)" for the Pokémon with the higher stat total, or "Same total" on a tie.

#### Scenario: Higher total
- **WHEN** Pikachu (320) is compared with Raichu (485)
- **THEN** the verdict reads "Raichu has the higher total (+165)"

#### Scenario: Tie
- **WHEN** two Pokémon with equal totals are compared
- **THEN** the verdict reads "Same total"
