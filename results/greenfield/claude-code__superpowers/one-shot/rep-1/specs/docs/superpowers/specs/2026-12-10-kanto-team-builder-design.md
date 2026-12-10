# Kanto Team Builder — Design

## Intent

Pokémon trainers plan a team for the Kanto region. They browse and search the
151 original Pokémon, open any of them for details and stats, explore each
type's strengths and weaknesses, and compare two Pokémon side by side. **Above
all**, they build a team of up to six and see at a glance which attacking types
the team is weak to.

## Goals / non-goals / anti-goals

- Goals: the six screens in the PO mockups (`/app/po-files/*.png`, 1280px and
  390px for each), with the team analysis as the most important.
- Non-goals: moves, abilities' effects, evolutions, Gen 1 ("past") rules, a
  rules toggle, accounts or server-side saving, multiple saved teams.
- Anti-goals: anything that needs the internet at runtime (fonts, CDNs,
  images); wrong type math; mixing old and modern data.

## Constraints

- Data source: frozen PokéAPI at `http://localhost:8000/api/v2/` (endpoints
  `pokemon`, `pokemon-species`, `type`; `count` is 151 Pokémon, 18 types).
  Sprites/artwork are served from `http://localhost:8000/media/...`.
- No internet when used; **no npm registry at build time** → no third-party
  packages. Node 22 is available.
- `/app/start.sh` starts the app on port **3000**.
- **Modern rules only (PO decision):** use `types` and `damage_relations`;
  ignore `past_types`, `past_damage_relations`, `past_stats`. So Clefairy is
  Fairy, Magnemite is Electric/Steel, the stats are HP/Attack/Defense/Sp. Atk/
  Sp. Def/Speed, and all 18 types exist.

## Approaches

1. **Single-page app in plain HTML/CSS/JS + tiny Node server (chosen).** The
   server serves static files and proxies `/api/*` and `/media/*` to
   `localhost:8000`, so the browser only talks to port 3000. The app loads the
   151 Pokémon and 18 types once and caches them in the browser; search,
   filtering and analysis are instant. Hash routes make every screen
   linkable.
2. Server-rendered pages from Node: fast first paint and no-JS support, but
   every keystroke/team change needs a round trip or duplicated logic.
3. One-time export to static JSON: simplest at runtime, but forks the data
   from the frozen API.

The builder had to choose (no packages ⇒ no frameworks) and picked 1. Trade-off
accepted: a one-time first load of ~170 local requests.

## Screens (from the mockups)

Common header: logo + "**Kanto** Team Builder"; nav pills **Pokédex**,
**Compare**, **Team** with a badge `n/6` (team size). The active section is a
dark pill. Below the header: a mono uppercase eyebrow, a huge tight display
title ending in a coral dot, a subtitle, and a large faint mono counter on the
right (`01 / 06` etc., a decorative section number). Warm off-white background,
white rounded cards, type-coloured chips (the standard type palette). On 390px:
nav wraps under the logo and grids collapse (Pokédex 2 columns, cards 1
column).

1. **Pokédex** (`#/`): eyebrow "THE ORIGINAL 151 ✦ YOUR JOURNEY STARTS HERE",
   title "Pokédex.", subtitle "Meet the Pokémon of Kanto. Find your favourites
   and build a team of your own." A search box ("Search by name or number")
   matches on name substring (case-insensitive) or number (`25`, `#025`,
   `025`). "FILTER BY TYPE" chips for all 18 types are toggle buttons
   (`aria-pressed`). **Up to two** types can be selected; a Pokémon must have
   **every** selected type (Water + Ice → Dewgong, Cloyster, Lapras).
   Selecting a third type drops the oldest selected one. Search and type filter
   combine (both must match). Search text and selected types live in the URL
   (`#/?q=char&types=fire,flying`) so "← Back to Pokédex" restores them. A
   small "All types →" link beside "FILTER BY TYPE" opens the type index. "Showing X of 151". Card grid (5 columns at 1280): `#001`,
   official artwork on a soft halo tinted by the primary type, name, type
   chips. A card opens the detail page. If nothing matches, show an empty state.
2. **Pokémon detail** (`#/pokemon/:id`): "← Back to Pokédex"; large artwork in a
   tinted circle with `#006`; eyebrow "THE KANTO POKÉDEX / #006"; name; genus
   (English `genera`, e.g. "Flame Pokémon"); type chips (they link to the type
   page); flavour text = the **last English** `flavor_text_entries` entry, with
   whitespace/form-feeds collapsed; Height (m, from dm), Weight (kg, from hg),
   Abilities (title-cased, hidden ones marked "(hidden)"). Buttons **Add to
   team** (becomes "Remove from team" when on the team; disabled with a
   "Team is full" note when 6/6) and **Compare** (opens compare with this
   Pokémon on the left). Cards below: **01 Base stats** (six bars + total) and
   **02 Type defenses** (attacking types grouped by multiplier: ×4, ×2, ×½, ×¼,
   ×0).
3. **Type guide** (`#/type/:name`): reached from type chips. Hero banner in the type colour: "THE TYPE GUIDE / 13" (type id), type name,
   "Strengths, weaknesses, and the Pokémon that call this type their own."
   Card **01 Attacking**: Super effective against / Not very effective against
   / No effect against. Card **02 Defending**: Weak to / Resists / Immune to.
   Empty lists show "None". Below: the Kanto Pokémon of that type, as Pokédex
   cards. Type chips on cards, detail pages, team and analysis link to
   `#/type/:name` (filter chips do not — they filter). The type index
   (`#/types`) is a grid of 18 type-coloured cards in the banner style.
4. **Compare** (`#/compare?left=25&right=26`): eyebrow "SIDE BY SIDE ✦ KNOW
   YOUR TEAM", title "Compare.", subtitle "Two Pokémon, one closer look. See how
   their base stats stack up." Two cards ("Left Pokémon" / "Right Pokémon"),
   each a `<select>` of all 151, then artwork, number, name, types; "VS"
   between them. A headline "Raichu has the higher total (+165)" (or "Both have
   the same total (N)"). A **Base stats** table: Stat | left | right, with the
   higher value highlighted and a `+diff` badge, plus a Total row. Selections
   update the URL (`left`/`right` are independent and optional). **A side that
   has not been chosen shows "Choose a Pokémon"** (select placeholder and card
   body) — there is no default Pokémon. The headline and stats table appear
   only when both sides are chosen.
5. **My team** (`#/team`): eyebrow "YOUR KANTO LINEUP ✦ MAKE IT YOURS", title
   "My team", subtitle "Six slots. Endless possibilities. Build a team that
   feels like yours.", counter `n / 6`. Editable "Team name" (default "My
   team"). Button **Analyse weaknesses** → analysis. Six slots ("01 / TEAM
   MEMBER"): artwork, number, name, type chips, **Remove**. Empty slots invite
   the user to add from the Pokédex. One of each species (builder's call).
6. **Team analysis** (`#/team/analysis`): "← Back to team", eyebrow "YOUR TEAM
   ✦ THE BIG PICTURE", title "Team analysis.", subtitle "See your team's
   strengths and where it might need a little backup.", counter `0n / 06`.
   - **Major threats** (card, eyebrow "WATCH OUT FOR"): an attacking type is a
     major threat when **Weak ≥ 2 and Weak > Resist**, where Weak = members
     taking >1× and Resist = members taking <1× (immunities included). Chips
     sorted by Weak descending, then standard type order (API id order). None
     → "No major threats."
   - **Not covered** (card, eyebrow "ROOM TO GROW"): defending types that none
     of the team members' own types hits for 2× (moves ignored), in type order.
     None → "Every type is covered."
   - **Type defenses** table ("THE COMPLETE PICTURE", "18 TYPES", "How your
     team fares against each attacking type."): rows = 18 attacking types;
     one column per member showing the multiplier (red for ×2/×4, green for
     ×½/×¼/×0, blank for ×1); then **Weak** and **Resist** counts. On 390px
     the table scrolls horizontally.
   - Empty team: show a prompt to add Pokémon instead of the cards.

## Type math

Multiplier of attacking type A against a Pokémon = product over its types T of
A's effect on T (from `damage_relations`: double 2, half 0.5, none 0, else 1).
Multipliers can be 0, ¼, ½, 1, 2, 4. Verified against the mockup team
(Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax): Major threats =
Rock; Not covered = Normal, Ghost, Electric, Psychic, Dragon, Dark.

## Persistence

The team (ordered list of Pokémon ids) and its name are saved in
`localStorage` and survive reloads. API data is cached in memory per session.

## Builder's calls

- Plain ES modules + CSS, no build step; Node `http` server in `server.js`.
  The server proxies `/api/v2/*` and `/media/*` to `localhost:8000`.
- Fonts: system font stacks (no web fonts are available offline); display
  title uses a heavy weight with tight letter-spacing to approach the mockup.
- Type colours: the common community palette matching the mockup chips.
- No duplicate species on a team.
- Filter/search state in the URL; type index layout (builder check, settled
  by the builder).
- Pure logic (type math, threats, coverage, search, formatting) lives in a
  module with no DOM access, unit-tested with `node --test`.
- Accessibility: real links/buttons, labels on inputs, alt text on images.
