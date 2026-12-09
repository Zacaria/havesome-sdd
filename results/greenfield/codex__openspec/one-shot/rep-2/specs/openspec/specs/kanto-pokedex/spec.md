# kanto-pokedex Specification

## Purpose

Help Kanto trainers research Pokémon and understand battle matchups using the local PokéAPI snapshot.

## Requirements

### Requirement: Browse Kanto Pokémon

The app SHALL show the original Pokémon with National Pokédex numbers 1 through 151 and support search by name or number.

#### Scenario: Search and open a species

- **WHEN** a trainer searches for a Pokémon and opens a result
- **THEN** the app shows its Pokédex number, artwork, types, height, weight, abilities and six base stats.

### Requirement: Explore battle types

The app SHALL show the frozen PokéAPI's current attack and defense matchups for all 18 standard types.

#### Scenario: Select a type

- **WHEN** a trainer selects a type
- **THEN** the app lists the types it deals and receives double, half and zero damage against.

### Requirement: Compare two Pokémon

The app SHALL let trainers select two Kanto Pokémon and compare their types and six base stats in aligned columns.

#### Scenario: Change a comparison selection

- **WHEN** the trainer changes either Pokémon
- **THEN** the comparison updates that column and preserves the other selection.
