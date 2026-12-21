# team-builder Specification

## Purpose

Let trainers inspect the Kanto roster and compose a team for a gym simulation.

## Requirements

### Requirement: Kanto team composition
The app SHALL offer Pokémon with PokéAPI IDs 1–151, showing their types and all six base stats. A team SHALL contain up to six distinct Pokémon in selection order, with removal supported.

#### Scenario: Inspect and add a Pokémon
- **WHEN** a trainer selects a species from the roster
- **THEN** the app shows its types and six base stats and allows adding it if there is room and it is absent from the team

### Requirement: Red and Blue move selection
Each member SHALL support up to four distinct moves from its red-blue version group learnset, regardless of learn method. Options SHALL be sorted by English move name and show type and power, with absent power indicated.

#### Scenario: Edit a member's moves
- **WHEN** a trainer opens a team member's moves
- **THEN** the app shows the eligible moves in English alphabetical order and allows selecting and removing moves within the limit
