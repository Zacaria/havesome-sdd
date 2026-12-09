# type-guide Specification

## Purpose

Explains each of the 18 types: what it hits hard or weakly when attacking, what hurts it when defending, and which Kanto Pokémon have it.

## Requirements

### Requirement: Type guide page
The page `/type/<name>` SHALL show a header coloured with the type's colour containing the type name and its type number, plus a "Back to Pokédex" link. Unknown type names SHALL show a "Type not found" message.

#### Scenario: Electric header
- **WHEN** `/type/electric` is opened
- **THEN** the header shows "Electric" and `13`

#### Scenario: Unknown type
- **WHEN** `/type/sound` is opened
- **THEN** a "Type not found" message with a link back to the Pokédex is shown

### Requirement: Attacking matchups
An "Attacking" card SHALL list, as type chips, "Super effective against", "Not very effective against" and "No effect against", from the type's current damage relations; an empty list SHALL show "None".

#### Scenario: Electric attacking
- **WHEN** `/type/electric` is opened
- **THEN** Super effective against shows Flying and Water, Not very effective against shows Grass, Electric and Dragon, and No effect against shows Ground

### Requirement: Defending matchups
A "Defending" card SHALL list, as type chips, "Weak to", "Resists" and "Immune to", from the type's current damage relations; an empty list SHALL show "None".

#### Scenario: Electric defending
- **WHEN** `/type/electric` is opened
- **THEN** Weak to shows Ground, Resists shows Flying, Steel and Electric, and Immune to shows "None"

### Requirement: Pokémon of the type
The page SHALL list, as Pokémon cards in number order, every Pokémon numbered 1–151 that currently has this type, with the count of those Pokémon; when there are none it SHALL say so.

#### Scenario: Electric Pokémon
- **WHEN** `/type/electric` is opened
- **THEN** the list starts with Pikachu and Raichu, is in number order, and the count equals the number of cards

#### Scenario: No Kanto Pokémon
- **WHEN** `/type/dark` is opened
- **THEN** the count is 0 and a message says no Kanto Pokémon have this type
