# team-analysis Specification

## Purpose

Shows at a glance which attacking types the trainer's team is weak to and which defending types its own types fail to hit super-effectively.

## Requirements

### Requirement: Type defenses table
The analysis page `/team/analysis` SHALL show a "Type defenses" table with one row per attacking type (all 18, in PokéAPI type id order), one column per team member (in team order, headed by name), and Weak and Resist columns. Each member cell SHALL show the multiplier that attacking type deals to that member (product over its types) as "4×", "2×", "½×", "¼×" or "0×", visually marked weak (above 1×) or resist (below 1×); 1× cells SHALL be blank.

#### Scenario: Rock row
- **WHEN** the team is Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax
- **THEN** the Rock row shows 4× for Charizard, 2× for Gyarados, blanks for the others, Weak 2 and Resist 0

### Requirement: Weak and Resist counts
For each attacking type, Weak SHALL be the number of members taking more than 1× and Resist the number taking less than 1×, with immunities (0×) counted as Resist.

#### Scenario: Immunity counts as resist
- **WHEN** the team contains Snorlax and Gengar and the attacking type is Ghost
- **THEN** Gengar (2×) counts as Weak and Snorlax (0×) counts as Resist

### Requirement: Major threats
The page SHALL list as "Major threats" every attacking type with Weak ≥ 2 and Weak > Resist, as type chips. 4× hits and types with no resistances get no special treatment. If no type qualifies, the card SHALL show "No major threats."

#### Scenario: Example team
- **WHEN** the team is Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax
- **THEN** Major threats lists only Rock (Electric has Weak 2 but Resist 2, so it is not listed)

### Requirement: Not covered
The page SHALL list as "Not covered" every type that none of the team members' own types hit for 2× (moves are ignored), as type chips in type id order. If every type is hit, it SHALL show "Every type is covered."

#### Scenario: Example team
- **WHEN** the team is Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax
- **THEN** Not covered lists Normal, Ghost, Electric, Psychic, Dragon and Dark

### Requirement: Empty team state
When the team has no members, the page SHALL show "Add Pokémon to your team to see its weaknesses." with a link to the Pokédex in place of Major threats, Not covered and the table.

#### Scenario: No members
- **WHEN** the user opens `/team/analysis` with an empty team
- **THEN** the empty-team message and Pokédex link are shown and no threats, coverage or table are shown

### Requirement: Back to team
The page SHALL have a "Back to team" link to `/team`.

#### Scenario: Back link
- **WHEN** the user clicks "Back to team"
- **THEN** the app navigates to `/team`
