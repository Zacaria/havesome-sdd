# Feature Specification: Kanto Team Planner

**Feature Branch**: `001-kanto-team-planner`

**Created**: 2026-12-08

**Status**: Draft (PO answers integrated)

**Input**: User description: "Pokémon trainers want a web app to plan their team for the Kanto region. They browse and search the 151 original Pokémon and open any of them to see its details and stats. They can explore each type's strengths and weaknesses, and compare two Pokémon side by side. Above all, they build a team of up to six Pokémon and see at a glance which attacking types the team is weak to. Environment: a frozen copy of PokéAPI runs at http://localhost:8000/api/v2/, and there is no internet access when the app is used. Build the app in /app; /app/start.sh must start it on port 3000."

## Clarifications

### Session 2026-12-08

- Q: Which type chart and typings should be used? → A: The current 18-type chart and current typings (types/damage_relations as they are today).
- Q: Can the same species be on the team twice? → A: No. Duplicates are not allowed.
- Q: When is an attacking type a team threat? → A: It is a Major threat only when Weak ≥ 2 AND Weak > Resist. Resist includes immune members.
- Q: Is there design material? → A: Yes. The PO mockups are in `/app/po-files/`.
- Q: On the Team analysis page, what does "Not covered" mean? → A: Defending types that none of the team members' own types hits super-effectively (×2), i.e. offensive coverage.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Build a team and see its weaknesses (Priority: P1)

A trainer adds up to six Pokémon from the original 151 to a team. As the team changes, a weakness summary immediately shows, for every attacking type, how the team fares against it, so the trainer sees at a glance which attacking types the team is weak to.

**Why this priority**: The request calls this the most important capability. It is the reason the app exists.

**Independent Test**: Add a known set of Pokémon (for example Charizard, Gyarados and Onix) and check that the summary marks each attacking type correctly from the type chart.

**Acceptance Scenarios**:

1. **Given** an empty team, **When** the trainer adds Bulbasaur, **Then** the team shows one member and the analysis shows Weak = 1 for Fire, Ice, Flying and Psychic, but lists no Major threats, because a single weak member is never a major threat.
2. **Given** a team of six, **When** the trainer tries to add a seventh Pokémon, **Then** the app does not add it and tells the trainer the team is full.
3. **Given** a team with members, **When** the trainer removes one, **Then** the summary updates immediately.
4. **Given** a team was built, **When** the trainer reloads or reopens the app, **Then** the team is still there.
5. **Given** the team Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax, **When** the trainer opens the analysis, **Then** Major threats = Rock only, and Not covered = Normal, Ghost, Electric, Psychic, Dragon, Dark.
6. **Given** a team of Charizard and Gyarados (both weak to Electric, none resist), **When** the analysis is shown, **Then** Electric is a Major threat (Weak 2 > Resist 0). Adding Pikachu (resists Electric) keeps it a threat (2 > 1). Adding Venusaur (resists) as well removes it (2 = 2).

---

### User Story 2 - Browse, search and view Pokémon details (Priority: P2)

A trainer browses the 151 original Pokémon in Pokédex order, filters the list by name, number or type, and opens any Pokémon to see its details: number, name, image, types, height, weight, abilities, base stats, and how much damage each attacking type deals to it.

**Why this priority**: Trainers need this to find Pokémon for their team, and it is useful on its own.

**Independent Test**: Search "char", confirm Charmander, Charmeleon and Charizard appear, open Charizard and check its types and base stats.

**Acceptance Scenarios**:

1. **Given** the list is open, **When** it loads, **Then** exactly 151 Pokémon (#001 Bulbasaur to #151 Mew) are shown with number, name, image and types.
2. **Given** the list, **When** the trainer types part of a name or a number, **Then** only matching Pokémon are shown.
3. **Given** the list, **When** the trainer filters by a type, **Then** only Pokémon with that type are shown.
4. **Given** a search with no matches, **When** results are shown, **Then** a clear "no Pokémon found" message is shown.
5. **Given** a Pokémon detail page, **When** it is opened, **Then** it shows the details and six base stats (HP, Attack, Defense, Sp. Atk, Sp. Def, Speed) plus their total, and lets the trainer add it to the team.

---

### User Story 3 - Explore type strengths and weaknesses (Priority: P3)

A trainer picks any type and sees what it hits super-effectively, not very effectively, or not at all when attacking, and what hits it hard, softly, or not at all when defending, plus the Kanto Pokémon that have that type.

**Why this priority**: This helps trainers understand the team summary, but it is secondary.

**Independent Test**: Open the Water type and check that it deals double damage to Fire, Ground and Rock and takes double damage from Electric and Grass.

**Acceptance Scenarios**:

1. **Given** the types view, **When** the trainer picks a type, **Then** its attacking and defending relationships are shown in the six groups above.
2. **Given** a type view, **When** the trainer selects a related type, **Then** the app goes to that type.

---

### User Story 4 - Compare two Pokémon side by side (Priority: P4)

A trainer chooses two Pokémon and sees them side by side: images, types, height, weight, each base stat with the higher value highlighted, and stat totals.

**Why this priority**: This is a helper for choosing between candidates.

**Independent Test**: Compare Alakazam and Machamp and check that higher stats are highlighted on the correct side.

**Acceptance Scenarios**:

1. **Given** the compare view, **When** two Pokémon are chosen, **Then** their stats are shown in aligned rows with the higher value of each row highlighted. Ties are not highlighted.
2. **Given** a Pokémon detail page, **When** the trainer chooses "compare", **Then** the compare view opens with that Pokémon already chosen.
3. **Given** a comparison, **When** the trainer swaps out one Pokémon, **Then** the comparison updates.

### Edge Cases

- Adding the same Pokémon twice is not allowed: a species already on the team cannot be added again, and its "Add to team" control shows it is already on the team.
- Opening a Pokémon that is not one of the 151 (for example #152 or a misspelled name) shows a "not found" message and a way back to the list.
- If the data source cannot be reached, the app shows a clear error message instead of a blank or broken page.
- An immunity (×0) on one member offsets other members' weaknesses to that type in the summary.
- An empty team shows a prompt to add Pokémon instead of an empty summary.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST list exactly the 151 original Kanto Pokémon (#1–#151) in Pokédex order.
- **FR-002**: Users MUST be able to filter the list by partial name (case-insensitive), by Pokédex number, and by type, and combine these filters.
- **FR-003**: Users MUST be able to open a detail view for any of the 151 Pokémon showing number, name, image, types, height, weight, abilities, the six base stats, their total, and how much damage each attacking type deals to it.
- **FR-004**: The app MUST provide a view per type showing its attacking relations (×2, ×½, ×0 dealt) and defending relations (×2, ×½, ×0 taken), plus the Kanto Pokémon that have that type.
- **FR-005**: The type chart used everywhere MUST be the current 18-type chart with current typings (e.g. Clefairy is Fairy, Magnemite is Electric/Steel), as in the data source's current type and damage-relation fields. Historical (past) typings and relations are ignored.
- **FR-006**: Users MUST be able to compare any two of the 151 Pokémon side by side, with the higher value of each stat highlighted.
- **FR-007**: Users MUST be able to add Pokémon to a team of up to six and remove them. The app MUST prevent a seventh member and MUST prevent the same species from appearing twice. Users can give the team a name (default "My team").
- **FR-008**: The team MUST persist on the user's device across page reloads and browser restarts.
- **FR-009**: For each of the 18 attacking types, the team analysis MUST show each member's multiplier, a **Weak** count (members taking >×1) and a **Resist** count (members taking <×1, *including* immune ×0 members — immunity is not counted separately). An attacking type is a **Major threat** if and only if Weak ≥ 2 AND Weak > Resist. Major threats are listed prominently at the top of the analysis (or "none" if there are none).
- **FR-010**: The team analysis MUST also list **Not covered** types: defending types that none of the team members' own types hits super-effectively (×2). This is offensive coverage based on member types; for example, a Fire/Flying member covers Grass, Ice, Bug, Steel and Fighting. An empty team shows no analysis.
- **FR-011**: The app MUST work with no internet access. All data and images come from the local data source or the app itself.
- **FR-012**: The app MUST start with a single command (`/app/start.sh`) and serve on port 3000.
- **FR-013**: Each view (Pokémon detail, type, comparison) MUST have its own address, so it can be bookmarked and the browser's back button works.

### Design

- The PO mockups in `/app/po-files/` (`pokedex`, `detail`, `type`, `compare`, `team`, `analysis`, each at 1280px and 390px) are the visual reference. Their layout, copy, colours and components should be followed closely.
- The views are Pokédex (list), Pokémon detail, Type guide, Compare, My team, and Team analysis (reached from "Analyse weaknesses" on My team, with "Back to team").
- The header has the logo "Kanto Team Builder" and navigation links Pokédex, Compare and Team, with an "n/6" team counter badge. The active section is highlighted.
- The detail page shows a large artwork image, the genus (e.g. "Flame Pokémon"), an English flavour-text description, height in m, weight in kg, abilities with "(hidden)" marked, "Add to team" and "Compare" buttons, a "Base stats" card and a "Type defenses" card.
- The compare page has two selectors (Left/Right Pokémon), a "VS" divider, a headline "X has the higher total (+N)", and a base stats table with difference badges (e.g. "+25") on the higher value.
- Type chips use the standard type colours. Type chips link to the type guide.

### Key Entities

- **Pokémon**: Pokédex number, name, image, one or two types, height, weight, abilities, six base stats.
- **Type**: name and damage relations to every other type, both attacking and defending.
- **Team**: a name plus an ordered list of up to six distinct Pokémon species, kept on the user's device.
- **Team analysis**: for each attacking type, the members' multipliers, Weak count, Resist count (immunities included) and Major threat flag, plus the list of Not covered defending types.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A trainer can build a full six-Pokémon team and identify its weaknesses in under 2 minutes.
- **SC-002**: Search results update in under 1 second as the trainer types.
- **SC-003**: For every possible team, every multiplier shown matches the type chart (100% accuracy).
- **SC-004**: All features work with the network disconnected, except for the local data source.
- **SC-005**: The app is usable on screens from 360px wide (phone) to desktop.

## Assumptions

- Single user, no accounts. The team is stored only in the browser.
- Data comes from the local PokéAPI copy. Images come from its local media.
- One team at a time. Saving multiple named teams is out of scope.
- Moves, ability descriptions, evolutions and in-battle calculations are out of scope.
- English names only.
