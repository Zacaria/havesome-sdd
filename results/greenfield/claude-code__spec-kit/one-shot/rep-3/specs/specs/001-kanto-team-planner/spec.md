# Feature Specification: Kanto Team Planner

**Feature Branch**: `001-kanto-team-planner`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "Pokémon trainers want a web app to plan their team for the Kanto region. They browse and search the 151 original Pokémon and open any of them to see its details and stats. They can explore each type's strengths and weaknesses, and compare two Pokémon side by side. Above all, they build a team of up to six Pokémon and see at a glance which attacking types the team is weak to. Environment: a frozen copy of PokéAPI runs at http://localhost:8000/api/v2/, and there is no internet access when the app is used. Build the app in /app; /app/start.sh must start it on port 3000."

## Clarifications

### Session 2026-12-08

- Q: Rule for flagging a team weakness? → A: Member is Weak when multiplier > 1× (blank = 1×). "Major threat" when ≥2 members Weak AND Weak > Resist (Resist = < 1×, immunities included). Empty → "No major threats."
- Q: Which type chart? → A: Modern 18-type chart and current typings; ignore past_types / past damage relations.
- Q: Team persistence & sharing? → A: One team saved in the browser (survives reload) + read-only share link `<origin>/team?ids=...`; opening it replaces the current team.
- Q: Design material / duplicates? → A: Follow PO mockups in `po-files/`; duplicate Pokémon NOT allowed on a team.
- Q: What does the analysis "Not covered" panel mean? → A: (derived from mockup, verified against data) attacking types that none of the team members' own types hits super-effectively (offensive same-type coverage). Mockup team → Normal, Ghost, Electric, Psychic, Dragon, Dark.
- Q: How do trainers reach type pages? → A: (PO delegated) Every type badge links to `/type/<name>`; the Pokédex page also has a "Browse types" row linking all 18 types. Main navigation stays Pokédex / Compare / Team.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Build a team and see its weaknesses (Priority: P1)

A trainer adds up to six Kanto Pokémon to a team. As the team changes, the app shows, for every attacking type, how the team as a whole fares against it, and clearly highlights the attacking types the team is weak to.

**Why this priority**: This is the core reason the app exists ("above all"). Without it, the app is only a Pokédex.

**Independent Test**: Add a known set of Pokémon (e.g., Charizard, Gyarados, Gengar) and verify the weakness summary matches a hand-computed type chart result; add a seventh and verify it is refused.

**Acceptance Scenarios**:

1. **Given** an empty team, **When** the trainer adds a Pokémon, **Then** it appears in one of six team slots and the weakness summary updates immediately.
2. **Given** a team of six, **When** the trainer tries to add another Pokémon, **Then** the addition is refused with a clear message that the team is full.
3. **Given** a team, **When** the trainer tries to add a Pokémon that is already on it, **Then** the addition is refused (no duplicates) with a clear message.
3a. **Given** a team containing Pokémon, **When** the trainer removes one, **Then** the slot frees up and the weakness summary recalculates.
4. **Given** a team, **When** the trainer opens the Team analysis view ("Analyse weaknesses"), **Then** a "Type defenses" table lists all 18 attacking types as rows, one column per member showing that member's multiplier (blank when 1×, red-tinted for >1×, green-tinted for <1×), plus "Weak" and "Resist" count columns.
5. **Given** a team, **Then** a "Major threats" panel lists every attacking type for which (a) 2 or more members are Weak (multiplier > 1×) AND (b) the number of Weak members is greater than the number of Resist members (multiplier < 1×, immunities included). If no type qualifies, the panel reads "No major threats."
6. **Given** a team of Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax, **Then** Major threats shows exactly Rock.
6a. **Given** a team, **Then** a "Not covered" panel lists the attacking types that no member's own type hits super-effectively (if none, it reads "Every type covered.") — e.g., for the team above: Normal, Ghost, Electric, Psychic, Dragon, Dark.
7. **Given** an empty team, **When** the trainer views the team page, **Then** they see an empty-state prompt explaining how to add Pokémon.

---

### User Story 2 - Browse and search the Kanto Pokédex (Priority: P2)

A trainer sees the list of all 151 original Pokémon with number, name, image and types, and narrows it by typing part of a name or number and/or filtering by type.

**Why this priority**: Finding Pokémon is the entry point to every other feature, including team building.

**Independent Test**: Open the list, confirm 151 entries; search "char" and confirm Charmander, Charmeleon, Charizard are shown; filter by Ghost and confirm the Gastly line.

**Acceptance Scenarios**:

1. **Given** the Pokédex page, **When** it loads, **Then** 151 Pokémon are listed in National Dex order (#001–#151).
2. **Given** the list, **When** the trainer types a partial name (case-insensitive) or a number, **Then** only matching Pokémon are shown.
3. **Given** the list, **When** the trainer selects a type filter, **Then** only Pokémon having that type are shown; combined with a search, both conditions apply.
4. **Given** a search with no matches, **Then** a "no Pokémon found" message is shown.
5. **Given** any listed Pokémon, **When** the trainer chooses "add to team", **Then** it is added (subject to the six-member limit).

---

### User Story 3 - View a Pokémon's details and stats (Priority: P2)

A trainer opens a Pokémon to see its image, number, name, category (genus), types, height, weight, abilities, a Pokédex description, and its six base stats (HP, Attack, Defense, Sp. Atk, Sp. Def, Speed) with total, plus its type matchups (what it is weak to, resists, is immune to).

**Why this priority**: Informs team choices; also reachable directly by link.

**Independent Test**: Open Pikachu's page and verify all listed fields match the data source.

**Acceptance Scenarios**:

1. **Given** the Pokédex, **When** the trainer opens a Pokémon, **Then** its detail view shows all fields listed above, with stats displayed as bars relative to a common scale.
2. **Given** a detail view, **When** the trainer chooses "add to team" or "compare", **Then** the corresponding action happens.
3. **Given** a detail view, **Then** the trainer can navigate to the previous/next Pokémon.
4. **Given** a link to a number outside 1–151, **Then** a friendly "not found" page is shown.

---

### User Story 4 - Explore type strengths and weaknesses (Priority: P3)

A trainer picks any type and sees what it hits super-effectively, not very effectively, and not at all when attacking, and the same three groups when defending; plus the Kanto Pokémon having that type. Type pages are reached from any type badge or the Pokédex "Browse types" row.

**Why this priority**: Supporting knowledge for team planning.

**Independent Test**: Open the Electric type and verify: super effective against Flying, Water; not very effective against Grass, Electric, Dragon; no effect against Ground; weak to Ground; resists Flying, Steel, Electric; immune to none.

**Acceptance Scenarios**:

1. **Given** a type page, **Then** offensive and defensive relations are shown in grouped lists (2×, ½×, 0×).
2. **Given** a type's page, **Then** the Kanto Pokémon of that type are listed and can be opened.
3. **Given** the Pokédex page, **Then** a "Browse types" row links to all 18 type pages; any type badge anywhere also opens its type page.

The modern chart and typings apply (18 types, e.g. Clefairy is Fairy, Magnemite is Electric/Steel); historical (Gen I) relations and typings are ignored.

---

### User Story 5 - Compare two Pokémon side by side (Priority: P3)

A trainer picks two Pokémon and sees them side by side: image, types, base stats with the higher value in each stat highlighted, stat totals, and their defensive weaknesses.

**Why this priority**: Helps decide between candidates; valuable but not essential.

**Independent Test**: Compare Mewtwo with Mew and verify each stat difference is highlighted correctly.

**Acceptance Scenarios**:

1. **Given** the Compare page, **When** the trainer selects two Pokémon, **Then** both appear side by side with stats aligned row by row and the higher value of each row highlighted (ties marked equal).
2. **Given** a comparison, **When** the trainer replaces either Pokémon, **Then** the comparison updates.
3. **Given** a comparison, **Then** a headline states which Pokémon has the higher base stat total and by how much (e.g., "Raichu has the higher total (+165)"), or that totals are equal.
4. **Given** a comparison, **Then** it can be shared/reopened via its link.

---

### Edge Cases

- Team already has six members → add is refused with a message.
- The same Pokémon added twice → refused; a Pokémon can appear on the team only once.
- A shared team link with invalid, out-of-range, or duplicate ids, or more than six → invalid/duplicate ids are ignored, and only the first six valid unique ids are kept.
- Dual-type Pokémon whose types cancel (e.g., 2× and ½×) → treated as neutral; stacked weaknesses (4×) and immunities (0×) are shown distinctly.
- Data source temporarily unreachable → a clear error with a retry option; the rest of the app stays usable.
- Image unavailable → a placeholder is shown.
- Comparing a Pokémon with itself → allowed, all stats show as equal.
- Search with whitespace or leading zeros ("025") → still matches.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST list exactly the 151 original Kanto Pokémon (#001–#151) with number, name, image and type(s).
- **FR-002**: Users MUST be able to search the list by partial name (case-insensitive) or number, and filter by type.
- **FR-003**: Users MUST be able to open a detail view for any of the 151 Pokémon showing image, number, name, genus, types, height, weight, abilities, Pokédex description, six base stats with total, and defensive type matchups.
- **FR-004**: Every Pokémon, type, comparison, and the team view MUST be reachable via its own address (deep-linkable).
- **FR-005**: Users MUST be able to view, for each type, its offensive and defensive relations grouped by multiplier, and the Kanto Pokémon of that type.
- **FR-006**: Type badges shown anywhere in the app MUST link to that type's page.
- **FR-007**: Users MUST be able to compare two Pokémon side by side with per-stat highlighting of the higher value.
- **FR-008**: Users MUST be able to add Pokémon to a team of at most six distinct Pokémon, remove them, and name the team; adds beyond six or of a Pokémon already on the team MUST be refused with a message. The team count (n/6) is visible in the main navigation on every page.
- **FR-009**: System MUST compute, for every one of the 18 attacking types, each team member's damage multiplier (0, ¼, ½, 1, 2, 4) and show per-type Weak (>1×) and Resist (<1×, immunity included) counts.
- **FR-010**: System MUST show a "Major threats" list: attacking types with Weak ≥ 2 AND Weak > Resist; when empty it MUST read "No major threats."
- **FR-010a**: System MUST show a "Not covered" list: attacking types that no team member's own types hit super-effectively.
- **FR-011**: One team MUST be saved in the browser and survive reloads. A read-only shareable link of the form `<origin>/team?ids=<comma-separated dex numbers>` MUST be offered; opening it replaces the current saved team with the linked one.
- **FR-012**: The app MUST work with no internet access, using only the local data source and its own assets.
- **FR-013**: Starting the app with the provided start script MUST serve it on port 3000.
- **FR-014**: The app MUST be usable on desktop and mobile-width screens.

### Key Entities

- **Pokémon**: National Dex number (1–151), name, types (1–2), base stats (6), height, weight, abilities, genus, description, image.
- **Type**: name; damage relations to and from every other type (multipliers 0, ½, 1, 2).
- **Team**: name plus ordered collection of 0–6 distinct Pokémon.
- **Team Weakness Summary**: per attacking type → each member's multiplier, Weak count, Resist count, and "major threat" flag.
- **Comparison**: a pair of Pokémon.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A trainer can build a six-Pokémon team from scratch in under 2 minutes.
- **SC-002**: After any team change, the weakness summary updates in under 1 second.
- **SC-003**: Search results update as the user types, in under 0.5 seconds per keystroke after the initial load.
- **SC-004**: 100% of team weakness results match a hand-computed reference type chart for a test set of teams.
- **SC-005**: All features function with the network disconnected except for the local data source.
- **SC-006**: A first-time user identifies the team's weaknesses within 5 seconds of opening the team view.

## Assumptions

- The team name is editable, defaults to "My team", is saved with the team in the browser, and is not part of the share link.
- Each Pokédex card offers a quick "add to team" action besides opening the detail view.
- Single anonymous user per browser; no accounts or login.
- Visual design follows the PO mockups in `po-files/` (desktop 1280px and mobile 390px): warm off-white background, bold display headings, type-coloured pill badges, white rounded cards, top navigation with Pokédex / Compare / Team (n/6), official artwork images.
- English names and descriptions; names displayed capitalized (e.g., "Mr. Mime", "Nidoran♀").
- Only default forms of the 151 Pokémon; no moves, evolutions, or items in scope.
- The Pokédex description shown is an English entry from the Kanto-era games when available.
- Weakness analysis is defensive and type-based only (abilities such as Levitate are not considered).
- The local data source is the only data provider; images are served from it too.
