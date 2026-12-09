# team-analysis Specification

## Purpose

Shows at a glance which attacking types the team is weak to, which threats are serious, and which defending types the team's own types cannot hit super-effectively.

## Requirements

### Requirement: Defensive multiplier
A member's multiplier against an attacking type SHALL be the product, over the member's current types, of 2 (double damage from), ½ (half damage from), 0 (no damage from) or 1 (otherwise). Multipliers SHALL be written `4×`, `2×`, `½×`, `¼×` or `0×`.

#### Scenario: Dual-type product
- **WHEN** Rock attacks Charizard (Fire/Flying)
- **THEN** the multiplier is `4×`

#### Scenario: Immunity dominates
- **WHEN** Electric attacks Golem (Rock/Ground)
- **THEN** the multiplier is `0×`

### Requirement: Type defenses table
The analysis page (`/team/analysis`) SHALL show a "Type defenses" table with one row per attacking type (all 18, type order), one column per member in team order (headed by the member's name) holding that member's multiplier, blank when it is 1×, then a "Weak" column counting members taking more than 1× and a "Resist" column counting members taking less than 1× (immunities included).

#### Scenario: Ground row
- **GIVEN** the team is Charizard, Pikachu
- **WHEN** the analysis page is shown
- **THEN** the Ground row shows `0×` for Charizard, `2×` for Pikachu, Weak 1 and Resist 1

#### Scenario: Neutral cells are blank
- **GIVEN** the team is Snorlax
- **WHEN** the analysis page is shown
- **THEN** the Normal row has a blank Snorlax cell, Weak 0 and Resist 0

### Requirement: Major threats
A "Major threats" card SHALL list, as type chips, the attacking types with Weak ≥ 2 and Weak > Resist, ordered by Weak descending then type order; when there are none it SHALL show "No major threats."

#### Scenario: Threat listed
- **GIVEN** the team is Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax
- **WHEN** the analysis page is shown
- **THEN** Major threats shows exactly Rock

#### Scenario: No threats
- **GIVEN** the team is Pikachu
- **WHEN** the analysis page is shown
- **THEN** Major threats shows "No major threats."

### Requirement: Offensive coverage gaps
A "Not covered" card SHALL list, as type chips in type order, the defending types that no member's own type hits for 2× (moves are ignored); when every type is covered it SHALL show "Every type is covered."

#### Scenario: Gaps listed
- **GIVEN** the team is Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax
- **WHEN** the analysis page is shown
- **THEN** Not covered shows Normal, Ghost, Electric, Psychic, Dragon, Dark

### Requirement: Analysis page frame
The page SHALL show the team size as `NN / 06` and a "Back to team" link. With an empty team it SHALL show a message inviting the user to add Pokémon instead of the cards and table.

#### Scenario: Empty team
- **GIVEN** the team is empty
- **WHEN** `/team/analysis` is opened
- **THEN** a message says the team is empty and links to the Pokédex
