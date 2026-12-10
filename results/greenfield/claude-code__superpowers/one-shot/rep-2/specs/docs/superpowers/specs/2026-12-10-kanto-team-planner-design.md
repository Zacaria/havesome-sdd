# Kanto Team Planner — Design

## Intent

Pokémon trainers plan a team for the Kanto region. They browse and search the 151 original
Pokémon, open any of them for details and stats, explore type strengths/weaknesses, compare two
Pokémon side by side, and — above all — build a team of up to six and see at a glance which
attacking types the team is weak to.

## Goals / non-goals / anti-goals

- Goals: fast offline browsing of #1–#151; correct modern type math; a clear team weakness view.
- Non-goals: moves, abilities affecting matchups, evolutions, Gen 1 rules, accounts/server-side storage.
- Anti-goals: any request to the internet at use time (no CDN fonts/scripts, no remote images);
  wrong multipliers (the analysis must be trustworthy).

## Constraints

- Frozen PokéAPI at `http://localhost:8000/api/v2/`; no internet when used. npm registry unreachable
  at build time → **no third-party dependencies**: plain Node.js 22 (built-ins only) + vanilla
  browser JS/CSS.
- Lives in `/app`; `/app/start.sh` starts it on port 3000.
- Rules: **today's rules only.** Use `types` and `damage_relations` as currently in the API (18 types).
  Ignore `past_types` and `past_damage_relations` entirely. Abilities never change matchups.
  Stats are the six modern ones: HP, Attack, Defense, Sp. Atk, Sp. Def, Speed.

## Approaches considered

- **A. Pre-fetched data + single-page app (chosen, builder's call).** On start, a Node server
  fetches 151 pokemon + 151 species + 18 types from the local PokéAPI once, writes a compact
  `data.json` cache (reused on later starts), serves it plus the static SPA on :3000, with
  history-API fallback so every route reloads. Instant search/compare/team math.
- B. Browser calls PokéAPI directly — ~170 requests per visit, depends on CORS, slow search.
- C. Server proxies each request live — no instant whole-list search, repeats work.

## Data

Per Pokémon: `id`, `slug` (API `name`, e.g. `mr-mime`), display name (English name from species
`names`, e.g. "Mr. Mime"), types (slot order), height (dm→m), weight (hg→kg), abilities
(with hidden flag; display names title-cased from slug), six base stats, artwork URL
(`sprites.other.official-artwork.front_default`, served from localhost:8000 — the server proxies
or the browser loads it from there; builder's call, must work offline), species genus
(English, e.g. "Seed Pokémon") and one English flavor text (first English entry; normalize
whitespace/form-feeds).

Per type: name and current `damage_relations`. Damage multiplier of attacking type T vs a Pokémon
= product over its types of (2 if in T.double_damage_to, ½ if half_damage_to, 0 if no_damage_to, else 1).

**Standard type order:** Normal, Fire, Water, Electric, Grass, Ice, Fighting, Poison, Ground,
Flying, Psychic, Bug, Rock, Ghost, Dragon, Dark, Steel, Fairy.

**Multiplier formatting:** `4×`, `2×`, `½×`, `¼×`, `0×` (1× normally blank/not shown).

## Routes (plain paths; server serves `index.html` for all)

### `/` — Pokédex
Grid of 151 cards: artwork, `#001`-style number, name, type chips; card links to `/pokemon/<slug>`.
Search box (trimmed): a query made only of digits, optionally prefixed with `#`, matches the exact
number (`25`, `025`, `#25` → only Pikachu; `1` → only Bulbasaur). Any other query matches anywhere
in the English display name, ignoring case (`mime` → Mr. Mime). Empty query shows all.
Optional type filter (18 types + "All"). Empty result shows exactly `No Pokémon match your search.`
with a `Clear filters` button that empties both the search box and the type selection.
No Add button on cards.

### `/pokemon/<slug>` — Detail
Artwork, number, name, type chips, genus, flavor text, height (m), weight (kg), abilities (hidden
ones marked "(hidden)"), six base stat bars + Total, links to compare.
**Type matchups** grouped under headings `4×`, `2×`, `½×`, `¼×`, `0×` (types listed in standard
order inside each group; empty groups hidden; 1× not shown).
**Add to team** button (only here). Inline message under the button:
- team already has 6 → `Your team is full (6/6).` (nothing added)
- already on team → `<Name> is already in your team.` (nothing added)
- success → `<Name> joined your team.`
Fullness is checked before duplicates. Unknown slug → "Pokémon not found" with link to `/`.

### `/types/<type>` — Type explorer
Selector/links for all 18 types. For the chosen type: Attacking — 2× to, ½× to, 0× to;
Defending — 2× from, ½× from, 0× from (chips, standard order, "None" when empty).
List of the 151 Pokémon having that type (cards linking to detail). `/types` (no type) shows the
type list. Unknown type → not-found message.

### `/compare?left=<slug>&right=<slug>` — Compare
Two pickers (select or searchable input among the 151) that update the query string.
Shows both artworks and names; verdict line above the table: `<Name> has the higher total (+N)`
or `Same total`. Table: one row per stat HP, Attack, Defense, Sp. Atk, Sp. Def, Speed, Total.
In each row the higher value is highlighted and followed by the difference, e.g. `110 +20`;
equal values: no highlight, no difference. **No types, no multipliers on this page.**
Each side with no (or unknown) Pokémon selected shows exactly `Choose a Pokémon.`; verdict and
table appear only when both sides are chosen.

### `/team` — Team
- `Team name` field, default `My team`, max 20 characters, persisted.
- Counter like `4/6`.
- Six slots: member slot = artwork, number, name, type chips, Remove button (removes immediately,
  no confirmation — builder's call). Empty slot = `Empty slot` linking to `/`.
- Read-only `Share link` field: `<origin>/team?ids=6,130,25` (ids in team order; team name not
  included — builder's call).
- `Analyse weaknesses` link → `/team/analysis`.
- Empty team: instead of slots show `Your team is empty.` and a `Browse the Pokédex` link.
- Opening `/team?ids=…` silently **replaces** the saved team: comma-separated numbers; unknown or
  invalid entries ignored (only 1–151 valid), repeats kept once, at most the first 6 kept.
  If no valid id remains, the saved team is left untouched (builder's call — a mistyped link can't wipe a team).
  Afterwards the URL is rewritten to `/team` (builder's call, so later edits aren't overwritten on reload).

### `/team/analysis` — Weakness analysis
Empty team → `Add Pokémon to your team to see its weaknesses.` + link to Pokédex.
Otherwise, in this order:
1. **Major threats**: type chips for attacking types where Weak ≥ 2 **and** Weak > Resist, ordered
   by Weak descending, then standard type order. None → `No major threats.`
2. **Not covered**: defending types that none of the members' own types hits for 2× (offense by
   the members' types; moves ignored). Chips in standard order. If every type is covered →
   `Every type is covered.`
3. **Table**: 18 rows (standard order), one column per team member (in team order) showing that
   member's multiplier vs the row's attacking type (blank when 1×), then `Weak` (count of members
   taking > 1×) and `Resist` (count taking < 1×, immunities included).

## Persistence

Team (ordered list of ids) and team name in `localStorage`. Shared across tabs on reload.

## Left to the builder

Visual styling (type chip colors, layout, responsive design), navigation header (Pokédex, Types,
Compare, Team), file layout, test approach (pure logic — multipliers, threats, coverage,
share-link parsing — should be unit-tested with `node:test`), data cache location and refresh,
how artwork is served.
