# type-guide Specification

## Purpose

Explains each type's strengths and weaknesses, both attacking and defending, and lists the Kanto Pokémon that have that type.

## Requirements

### Requirement: Type header
The type page `/types/<type>` SHALL show the type's name on a banner in the type's colour, with the label "The type guide / <id>" where id is the PokéAPI type id (e.g. 13 for Electric).

#### Scenario: Electric header
- **WHEN** the user opens `/types/electric`
- **THEN** the banner shows "Electric" and "13"

### Requirement: Attacking relations
Under "Attacking" the page SHALL list the types this type is "Super effective against" (double_damage_to), "Not very effective against" (half_damage_to) and has "No effect against" (no_damage_to), as type chips. An empty list SHALL show "None".

#### Scenario: Electric attacking
- **WHEN** the user opens `/types/electric`
- **THEN** Super effective against shows Flying and Water; Not very effective against shows Grass, Electric and Dragon; No effect against shows Ground

### Requirement: Defending relations
Under "Defending" the page SHALL list "Weak to" (double_damage_from), "Resists" (half_damage_from) and "Immune to" (no_damage_from), as type chips. An empty list SHALL show "None".

#### Scenario: Electric defending
- **WHEN** the user opens `/types/electric`
- **THEN** Weak to shows Ground; Resists shows Flying, Steel and Electric; Immune to shows "None"

### Requirement: Pokémon of the type
The page SHALL list, as cards in number order, the Kanto Pokémon (#001–#151) that have this type in either slot, with the count. Each card SHALL link to that Pokémon's detail page. A type with no Kanto Pokémon SHALL show a count of 0 and a "No Kanto Pokémon have this type." message.

#### Scenario: Ghost Pokémon
- **WHEN** the user opens `/types/ghost`
- **THEN** the page shows 3 Pokémon: Gastly, Haunter, Gengar

#### Scenario: Type without Kanto Pokémon
- **WHEN** the user opens `/types/dark`
- **THEN** the count is 0 and the empty message is shown
