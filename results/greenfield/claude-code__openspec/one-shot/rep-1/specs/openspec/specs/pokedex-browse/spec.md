# pokedex-browse Specification

## Purpose

Lets trainers browse the 151 original Kanto Pokémon and narrow the list by name, number and type to find the ones they want.

## Requirements

### Requirement: Pokédex list
The Pokédex page (`/`) SHALL list Pokémon #001–#151 in number order as cards. Each card SHALL show only the artwork, number, name and type chips, and SHALL link to that Pokémon's detail page.

#### Scenario: Full list
- **WHEN** the user opens `/` with no search or filter
- **THEN** 151 cards are shown, starting with #001 Bulbasaur and ending with #151 Mew

#### Scenario: Card opens detail
- **WHEN** the user clicks the Charmander card
- **THEN** the app navigates to `/pokemon/charmander`

### Requirement: Search by name or number
A search box ("Search by name or number") SHALL filter the list as the user types. Surrounding spaces are ignored. If the query is digits, optionally prefixed with `#`, it SHALL match the Pokémon whose number equals that value (leading zeros allowed). Otherwise it SHALL match Pokémon whose name contains the query anywhere, case-insensitively.

#### Scenario: Partial name match
- **WHEN** the user types "CHU"
- **THEN** Pikachu and Raichu are shown

#### Scenario: Number match
- **WHEN** the user types "#25", "25" or "025"
- **THEN** only Pikachu is shown

#### Scenario: Number is exact
- **WHEN** the user types "1"
- **THEN** only Bulbasaur (#001) is shown, not #010 or #100

### Requirement: Type filter
The page SHALL show one filter chip for each of the 18 types. Clicking a chip toggles it. At most two types can be selected at once; while two are selected, clicking a third unselected chip SHALL have no effect. A Pokémon SHALL be shown only if it has every selected type. The type filter combines with the search.

#### Scenario: Single type
- **WHEN** the user selects Ghost
- **THEN** only Gastly, Haunter and Gengar are shown

#### Scenario: Two types must both match
- **WHEN** the user selects Fire and Flying
- **THEN** only Charizard and Moltres are shown

#### Scenario: Third type
- **WHEN** two types are selected and the user clicks a third type chip
- **THEN** the selection does not change

### Requirement: Result count
The page SHALL show "Showing <n> of 151" for the current results.

#### Scenario: Count after filtering
- **WHEN** the search matches 2 Pokémon
- **THEN** the page shows "Showing 2 of 151"

### Requirement: No results state
When no Pokémon match, the page SHALL show "No Pokémon match your search." and a "Clear filters" button that empties the search and clears all selected types.

#### Scenario: Clearing filters
- **WHEN** the search "zzz" matches nothing and the user clicks "Clear filters"
- **THEN** the search box is empty, no types are selected and all 151 Pokémon are shown
