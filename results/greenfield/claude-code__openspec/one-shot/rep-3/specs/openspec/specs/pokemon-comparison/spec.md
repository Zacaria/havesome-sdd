# pokemon-comparison Specification

## Purpose

Lets trainers put two Kanto Pokémon side by side and see how their base stats stack up, stat by stat and in total.

## Requirements

### Requirement: Selection via URL
The compare page SHALL be served at `/compare` with optional query parameters `left=<slug>` and `right=<slug>`. Each side SHALL have a selector ("Left Pokémon", "Right Pokémon") listing the 151 Pokémon by display name in number order. Changing a selector SHALL update the URL. A side with no valid selection SHALL show "Choose a Pokémon".

#### Scenario: Both sides from URL
- **WHEN** the user opens `/compare?left=pikachu&right=raichu`
- **THEN** the selectors show Pikachu and Raichu and both cards are shown

#### Scenario: Left only
- **WHEN** the user opens `/compare?left=pikachu`
- **THEN** the left card shows Pikachu and the right side shows "Choose a Pokémon"

#### Scenario: Selecting updates URL
- **WHEN** on `/compare?left=pikachu` the user selects Raichu in the right selector
- **THEN** the URL becomes `/compare?left=pikachu&right=raichu`

#### Scenario: Invalid slug
- **WHEN** the user opens `/compare?left=unknown`
- **THEN** the left side shows "Choose a Pokémon"

### Requirement: Pokémon cards
Each selected side SHALL show the artwork, number, display name and type chips of the Pokémon, separated by a "VS" marker.

#### Scenario: Card content
- **WHEN** Pikachu is selected on the left
- **THEN** the left card shows the Pikachu artwork, `#025`, `Pikachu` and an Electric chip

### Requirement: Total verdict
When both sides are selected, the page SHALL show a verdict on total base stats: `<Name> has the higher total (+<difference>)`, or `Same total` when the totals are equal.

#### Scenario: Higher total
- **WHEN** Pikachu (320) and Raichu (485) are compared
- **THEN** the verdict reads `Raichu has the higher total (+165)`

#### Scenario: Tie
- **WHEN** the same Pokémon is selected on both sides
- **THEN** the verdict reads `Same total`

### Requirement: Side-by-side base stats
When both sides are selected, a "Base stats" table SHALL list HP, Attack, Defense, Sp. Atk, Sp. Def, Speed and Total with one column per Pokémon. For each row the higher value SHALL be highlighted and accompanied by the difference (`+<n>`); equal values SHALL have no highlight. No type match-up section is shown on this page.

#### Scenario: Stat highlight
- **WHEN** Pikachu and Raichu are compared
- **THEN** the HP row shows 35 for Pikachu and a highlighted 60 with `+25` for Raichu

#### Scenario: Equal stat
- **WHEN** two Pokémon have the same Speed
- **THEN** neither Speed value is highlighted and no difference is shown
