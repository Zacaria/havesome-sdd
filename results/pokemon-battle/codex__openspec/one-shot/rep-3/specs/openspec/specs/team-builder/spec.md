# team-builder Specification

## Purpose

Trainers can inspect the original Kanto roster and compose a team for a gym simulation.

## Requirements

### Requirement: Inspect original Pokémon
The app SHALL show only Pokédex entries 1 through 151 in its roster and show each selected species' types and six base stats from frozen PokéAPI.

#### Scenario: Browse and inspect
- **WHEN** a trainer searches the roster and opens a species
- **THEN** the app shows that species' types and HP, Attack, Defense, Special Attack, Special Defense, and Speed

### Requirement: Compose a team
The app SHALL support an ordered draft of up to six distinct Pokémon and up to four distinct learnable moves per member, displaying each move's type and power.

#### Scenario: Edit a member
- **WHEN** a trainer adds a species and chooses moves from its frozen PokéAPI learnset
- **THEN** the choices appear on the member and moves with null power are marked with a dash
- **AND** a trainer can remove a move or member to free its slot

#### Scenario: Enforce roster and move limits
- **WHEN** a trainer reaches the team limit or a member's move limit
- **THEN** the app prevents additions beyond that limit or duplicate selections
