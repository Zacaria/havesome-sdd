# team-analysis Specification

## Purpose

Shows trainers at a glance which attacking types their team is weak to, which types it resists, and which defending types none of its members' own types hit super-effectively.

## Requirements

### Requirement: Analysis page
The `/team/analysis` page SHALL show a "Back to team" link, the team size as `<nn> / 06`, and three sections: "Major threats", "Not covered" and "Type defenses".

#### Scenario: Sections present
- **WHEN** the team has at least one member and the user opens `/team/analysis`
- **THEN** the Major threats, Not covered and Type defenses sections are shown

### Requirement: Empty team analysis
When the team is empty, the page SHALL show "Add Pokémon to your team to see its weaknesses." and a link to the Pokédex instead of the sections.

#### Scenario: Empty
- **WHEN** the team is empty and the user opens `/team/analysis`
- **THEN** "Add Pokémon to your team to see its weaknesses." and a link to `/` are shown

### Requirement: Type defenses table
The table SHALL have one row per attacking type (all 18, in type order) and one column per member (headed by display name, in team order), followed by "Weak" and "Resist" columns. Each member cell SHALL show the damage multiplier of that attacking type against the member (product over the member's current types) as `4×`, `2×`, `½×`, `¼×` or `0×`, and SHALL be blank for 1×. Cells above 1× and below 1× SHALL be visually distinguished.

#### Scenario: Multiplier cells
- **WHEN** the team contains Charizard
- **THEN** its cell shows `4×` in the Rock row, `0×` in the Ground row and is blank in the Normal row

### Requirement: Weak and Resist counts
For each attacking type, "Weak" SHALL be the number of members taking more than 1× from it and "Resist" the number taking less than 1× (immunities included).

#### Scenario: Example team counts
- **WHEN** the team is Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax
- **THEN** the Fighting row shows Weak 1 and Resist 4, the Rock row shows Weak 2 and Resist 0, and the Normal row shows Weak 0 and Resist 0

### Requirement: Major threats
"Major threats" SHALL list, as type chips, every attacking type with Weak ≥ 2 and Weak > Resist, ordered by Weak descending then type order. If none, it SHALL show "No major threats."

#### Scenario: Example team threats
- **WHEN** the team is Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax
- **THEN** Major threats lists only Rock (Electric with Weak 2 / Resist 2 and Ice with Weak 1 / Resist 0 are not listed)

#### Scenario: No threats
- **WHEN** the team is only Pikachu
- **THEN** "No major threats." is shown

### Requirement: Coverage gaps
"Not covered" SHALL list, as type chips in type order, the defending types that none of the members' own types hits for 2× (moves are ignored). If every type is hit, it SHALL show "Every type is covered."

#### Scenario: Example team gaps
- **WHEN** the team is Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax
- **THEN** Not covered lists Normal, Ghost, Electric, Psychic, Dragon, Dark

### Requirement: Live update
The analysis SHALL always reflect the current stored team.

#### Scenario: After removal
- **WHEN** the user removes a member on `/team` and then opens `/team/analysis`
- **THEN** the removed member no longer has a column and the counts are recomputed
