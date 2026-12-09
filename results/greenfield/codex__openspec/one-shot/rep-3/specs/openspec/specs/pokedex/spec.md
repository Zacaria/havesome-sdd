# pokedex Specification

## Purpose

Help trainers research the original Kanto Pokémon and compare candidates for their team.

## Requirements

### Requirement: Browse and search the original 151
The Pokédex SHALL show National Pokédex entries 1–151 in number order and filter by name, number, or current type.

#### Scenario: Search the catalog
- **WHEN** a trainer enters a name fragment or Pokédex number
- **THEN** the catalog shows matching Kanto entries and indicates when no entry matches

### Requirement: View details and compare stats
The app SHALL show artwork, types, height, weight, abilities, and all six base stats for a selected entry and provide a comparison of two selectable entries with aligned stat rows.

#### Scenario: Compare two candidates
- **WHEN** a trainer selects two Pokémon in Compare
- **THEN** the app shows both Pokémon and the corresponding base stat values side by side
