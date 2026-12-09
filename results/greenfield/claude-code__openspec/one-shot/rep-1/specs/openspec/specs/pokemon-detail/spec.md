# pokemon-detail Specification

## Purpose

Shows everything a trainer needs to judge one Kanto Pokémon (identity, description, base stats and type defenses) and lets them add it to the team or compare it.

## Requirements

### Requirement: Identity and description
The detail page `/pokemon/<slug>` SHALL show the official artwork, number, display name, English genus (e.g. "Flame Pokémon"), type chips, and a description. The description SHALL be the last English `flavor_text_entries` entry, with each run of line breaks and form feeds replaced by a single space.

#### Scenario: Charizard identity
- **WHEN** the user opens `/pokemon/charizard`
- **THEN** the page shows "#006", "Charizard", "Flame Pokémon" and Fire and Flying chips

#### Scenario: Description cleaned
- **WHEN** the last English flavor text contains `\n` or `\f` characters
- **THEN** each is shown as a single space

### Requirement: Physical info and abilities
The page SHALL show height in metres (API value ÷ 10, one decimal, e.g. "1.7 m"), weight in kilograms (API value ÷ 10, one decimal, e.g. "90.5 kg"), and abilities in slot order, title-cased, with hidden abilities suffixed " (hidden)".

#### Scenario: Charizard info
- **WHEN** the user opens Charizard
- **THEN** the page shows "1.7 m", "90.5 kg" and "Blaze, Solar Power (hidden)"

### Requirement: Base stats
The page SHALL show the six base stats labelled HP, Attack, Defense, Sp. Atk, Sp. Def and Speed, each with its value and a bar, followed by Total, the sum of the six.

#### Scenario: Charizard total
- **WHEN** the user opens Charizard
- **THEN** HP 78, Attack 84, Defense 78, Sp. Atk 109, Sp. Def 85, Speed 100 and Total 534 are shown

### Requirement: Type defenses
The page SHALL group the 18 attacking types by the damage multiplier they deal to this Pokémon (the product over its types), under the headings 4×, 2×, ½×, ¼× and 0×, in that order. 1× SHALL NOT be shown, and groups with no types SHALL be hidden.

#### Scenario: Charizard defenses
- **WHEN** the user opens Charizard
- **THEN** 4× lists Rock; 2× lists Water and Electric; ½× lists Fighting, Steel, Fire and Fairy; ¼× lists Bug and Grass; 0× lists Ground

#### Scenario: Empty groups hidden
- **WHEN** the Pokémon has no 4× weakness
- **THEN** no 4× heading is shown

### Requirement: Previous and next
The page SHALL link to the adjacent Pokémon by number. #001 SHALL have no previous link and #151 no next link.

#### Scenario: Neighbours
- **WHEN** the user opens #025 Pikachu
- **THEN** there is a previous link to #024 Arbok and a next link to #026 Raichu

### Requirement: Add to team
The page SHALL have an "Add to team" button. When the team has fewer than 6 members and this Pokémon is not in it, clicking SHALL add it. When the team is full, clicking SHALL add nothing and show "Your team is full (6/6)." under the button; the button stays enabled. When this Pokémon is already in the team, the button SHALL read "Remove from team" and clicking it SHALL remove it.

#### Scenario: Add
- **WHEN** the team has 2 members and the user clicks "Add to team" on Pikachu
- **THEN** Pikachu joins the team, the header shows "3/6" and the button reads "Remove from team"

#### Scenario: Team full
- **WHEN** the team has 6 members not including Mew and the user clicks "Add to team" on Mew
- **THEN** the team is unchanged and "Your team is full (6/6)." appears under the button

### Requirement: Compare shortcut
The page SHALL have a "Compare" button that opens `/compare?left=<slug>`.

#### Scenario: Compare from detail
- **WHEN** the user clicks "Compare" on Pikachu's page
- **THEN** the app opens `/compare?left=pikachu` with Pikachu on the left
