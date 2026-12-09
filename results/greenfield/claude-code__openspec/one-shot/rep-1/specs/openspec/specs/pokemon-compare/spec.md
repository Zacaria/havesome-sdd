# pokemon-compare Specification

## Purpose

Lets trainers put two Kanto Pokémon side by side and see which has the stronger base stats, stat by stat and in total.

## Requirements

### Requirement: Choosing two Pokémon
The Compare page `/compare` SHALL have a "Left Pokémon" and a "Right Pokémon" picker listing all 151 Pokémon in number order. The choices SHALL be reflected in the URL as `?left=<slug>&right=<slug>` so that reloading keeps them. A side with no choice (or an unknown slug) SHALL show "Choose a Pokémon"; there is no default pair. The same Pokémon MAY be chosen on both sides.

#### Scenario: Empty compare
- **WHEN** the user opens `/compare` with no parameters
- **THEN** both sides show "Choose a Pokémon" and no stats table or verdict is shown

#### Scenario: Pre-selected left
- **WHEN** the user opens `/compare?left=pikachu`
- **THEN** Pikachu is shown on the left and the right shows "Choose a Pokémon"

#### Scenario: Choice kept on reload
- **WHEN** the user picks Raichu on the right and reloads
- **THEN** Raichu is still selected on the right

### Requirement: Side cards
Each chosen side SHALL show the Pokémon's artwork, number, name and type chips.

#### Scenario: Card content
- **WHEN** Pikachu is chosen on the left
- **THEN** the left card shows its artwork, "#025", "Pikachu" and an Electric chip

### Requirement: Stat comparison
When both sides are chosen, the page SHALL show a "Base stats" table with one row each for HP, Attack, Defense, Sp. Atk, Sp. Def, Speed and Total, with the left and right values. In each row the higher value SHALL be highlighted and shown with the difference (e.g. "+25"). Equal values are not highlighted.

#### Scenario: Pikachu vs Raichu HP
- **WHEN** Pikachu (HP 35) is on the left and Raichu (HP 60) on the right
- **THEN** the HP row highlights Raichu's 60 with "+25"

### Requirement: Verdict
When both sides are chosen, the page SHALL show a verdict line: "<Name> has the higher total (+<difference>)" or, if the totals are equal, "Both have the same total (<total>)".

#### Scenario: Higher total
- **WHEN** Pikachu (total 320) is compared with Raichu (total 485)
- **THEN** the verdict reads "Raichu has the higher total (+165)"

#### Scenario: Equal totals
- **WHEN** Pikachu is compared with Pikachu
- **THEN** the verdict reads "Both have the same total (320)"
