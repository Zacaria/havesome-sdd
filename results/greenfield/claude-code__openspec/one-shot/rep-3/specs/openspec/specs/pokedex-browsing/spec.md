# pokedex-browsing Specification

## Purpose

Lets trainers browse the 151 Kanto Pokémon and narrow the list down by name, Pokédex number and type to find the ones they want.

## Requirements

### Requirement: Pokédex grid
The Pokédex page (`/`) SHALL list the 151 Kanto Pokémon in Pokédex number order as cards. Each card SHALL show the artwork, number, display name and type chips, and SHALL link to `/pokemon/<slug>`.

#### Scenario: Full list
- **WHEN** the user opens `/` with no search or filter
- **THEN** 151 cards are shown, starting with `#001 Bulbasaur` and ending with `#151 Mew`, and the text `Showing 151 of 151` is displayed

#### Scenario: Open a Pokémon
- **WHEN** the user clicks the Charizard card
- **THEN** the app navigates to `/pokemon/charizard`

### Requirement: Search by name or number
The page SHALL provide a search field ("Search by name or number"). A text query SHALL match Pokémon whose display name or slug contains it, case-insensitively. A numeric query (optionally prefixed with `#`, leading zeros allowed) SHALL match the Pokémon with that number.

#### Scenario: Name search
- **WHEN** the user types `char`
- **THEN** only Charmander, Charmeleon and Charizard are shown and `Showing 3 of 151` is displayed

#### Scenario: Number search
- **WHEN** the user types `25` or `#025`
- **THEN** only Pikachu is shown

#### Scenario: Special-character names
- **WHEN** the user types `mr. mime` or `mr-mime`
- **THEN** Mr. Mime is shown

### Requirement: Type filter
The page SHALL show one toggle chip per type, in the app's type order. Up to two types SHALL be selectable at once; a Pokémon SHALL be listed only if it has all selected types. While two types are selected, the other chips SHALL be disabled. Clicking a selected chip SHALL deselect it.

#### Scenario: Single type
- **WHEN** the user selects Fire
- **THEN** only Fire-type Pokémon are shown

#### Scenario: Two types
- **WHEN** the user selects Fire and Flying
- **THEN** only Pokémon with both types (Charizard, Moltres) are shown

#### Scenario: Third type blocked
- **WHEN** two types are selected
- **THEN** the remaining type chips cannot be selected

#### Scenario: Combined with search
- **WHEN** Water is selected and the search is `star`
- **THEN** Staryu, Starmie and Omastar are shown

### Requirement: Empty results
When no Pokémon match, the page SHALL show `Showing 0 of 151` and a message "No Pokémon match your search."

#### Scenario: No match
- **WHEN** the user searches for `zzz`
- **THEN** "No Pokémon match your search." is shown

### Requirement: Shareable list state
The search text and selected types SHALL be reflected in the page URL query (`q` and `types`, comma-separated) so that reloading or sharing the URL restores them.

#### Scenario: Restore from URL
- **WHEN** the user opens `/?types=fire,flying`
- **THEN** Fire and Flying are selected and only Charizard and Moltres are shown
