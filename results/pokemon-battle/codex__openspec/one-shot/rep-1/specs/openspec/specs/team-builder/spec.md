# team-builder Specification

## Purpose

Let trainers assemble and inspect a team for a Kanto gym challenge.

## Requirements

### Requirement: Original Pokémon team

The app SHALL let trainers select up to six distinct Pokémon among Pokédex entries 1–151, in battle order, and inspect each member's types and six base stats.

#### Scenario: Build a team

- **WHEN** a trainer searches for an original Pokémon and adds it to the team
- **THEN** the Pokémon appears in the next team position with its types and base stats available
- **AND** the app prevents duplicates and additions beyond six members

### Requirement: Configure moves

The app SHALL show each member's available moves with their type and power, and allow up to four distinct selections per member.

#### Scenario: Inspect and select moves

- **WHEN** a trainer opens a member's moves
- **THEN** the app displays each move's type and power, identifying moves with null power
- **AND** the trainer can add or remove moves within the limit
