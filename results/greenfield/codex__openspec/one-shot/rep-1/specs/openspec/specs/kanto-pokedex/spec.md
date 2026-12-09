# kanto-pokedex Specification

## Purpose

Help trainers discover and evaluate Pokémon from the original Kanto roster.

## Requirements

### Requirement: Browse and search the original roster
The app SHALL list Pokémon numbered 1 through 151 in national Pokédex order and support case-insensitive name and Pokédex number searches.

#### Scenario: Search and open a Pokémon
- **WHEN** a trainer searches for a Pokémon by name or number and opens its result
- **THEN** the app shows its name, number, typing, height, weight, abilities, and all six base stats

### Requirement: Compare two Pokémon
The app SHALL allow trainers to select any two original Pokémon and compare their types and six base stats side by side.

#### Scenario: Change a comparison selection
- **WHEN** a trainer selects or replaces either Pokémon
- **THEN** the comparison displays the selected Pokémon and aligns equivalent stats for both selections
