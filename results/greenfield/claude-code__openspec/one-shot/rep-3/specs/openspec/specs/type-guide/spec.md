# type-guide Specification

## Purpose

Lets trainers explore any of the 18 types: what it hits hard, what resists it, what it fears, and which Kanto Pokémon carry it.

## Requirements

### Requirement: Type page addressing
The type guide SHALL be served at `/types/<type>` for each of the 18 type names (lower case API names). Any other value SHALL show "Type not found" with a link back to the Pokédex.

#### Scenario: Valid type
- **WHEN** the user opens `/types/electric`
- **THEN** the Electric type guide is shown

#### Scenario: Invalid type
- **WHEN** the user opens `/types/sound`
- **THEN** "Type not found" and a link to the Pokédex are shown

### Requirement: Type header
The page SHALL show a "Back to Pokédex" link and a header banner in the type's colour with the label `The type guide / <type id>` and the type name (e.g. `Electric`, id 13).

#### Scenario: Electric header
- **WHEN** the user opens `/types/electric`
- **THEN** the banner is coloured #F7D02C and shows `Electric` and `13`

### Requirement: Attacking relations
An "Attacking" section SHALL list, as type chips in type order, the types this type is "Super effective against" (2×), "Not very effective against" (½×) and has "No effect against" (0×). An empty group SHALL show "None".

#### Scenario: Electric attacking
- **WHEN** the user opens `/types/electric`
- **THEN** Super effective against shows Flying, Water; Not very effective against shows Grass, Electric, Dragon; No effect against shows Ground

### Requirement: Defending relations
A "Defending" section SHALL list, as type chips in type order, the types this type is "Weak to" (2×), "Resists" (½×) and is "Immune to" (0×). An empty group SHALL show "None".

#### Scenario: Electric defending
- **WHEN** the user opens `/types/electric`
- **THEN** Weak to shows Ground; Resists shows Flying, Steel, Electric; Immune to shows None

### Requirement: Kanto Pokémon of the type
The page SHALL list the Kanto Pokémon (1–151) having this type, as Pokédex-style cards in number order, with the count shown as `<n> Pokémon`. If there are none, it SHALL show `0 Pokémon` and "No Kanto Pokémon have this type."

#### Scenario: Electric Pokémon
- **WHEN** the user opens `/types/electric`
- **THEN** `9 Pokémon` is shown, followed by cards starting with Pikachu and Raichu

#### Scenario: Type with no Kanto Pokémon
- **WHEN** the user opens `/types/dark`
- **THEN** `0 Pokémon` and "No Kanto Pokémon have this type." are shown
