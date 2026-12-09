# Research: Kanto Team Planner

## R1. Stack without network access
- **Decision**: Use plain Node.js 22 (`http` and the built-in `fetch`) and a vanilla ES-module SPA. Tests use `node --test`.
- **Rationale**: The npm registry is unreachable, so no packages can be installed. The app is small: 6 views and 151 records.
- **Alternatives**: React/Vite or Express were rejected because they cannot be installed offline and would be overkill.

## R2. Data access path
- **Decision**: On start-up, the server fetches `pokemon/1..151`, `pokemon-species/1..151` and the 18 `type/{name}` resources, with concurrency limited to about 16. It normalises them into compact JSON and exposes them via `/api/*`. The result is cached to `.cache/data.json` for fast restarts. Images are proxied through `/media/*` to `localhost:8000/media/*`.
- **Rationale**: The browser may not be able to reach port 8000, for example when the app is reached through port forwarding. A single origin avoids CORS and mixed-host problems. One compact list payload (~60 KB) allows instant client-side search.
- **Alternatives**: A browser calling PokéAPI directly was rejected because it needs 300+ requests and depends on port 8000 being reachable.
- **Resilience**: If PokéAPI is not ready yet, the server retries in the background, and `/api/*` returns 503 `{error}` until data is loaded. The UI shows an error with a Retry button.

## R3. Type chart
- **Decision**: Use the current `damage_relations` of each `type` and the current `types` of each Pokémon. Ignore `past_*`. Only the 18 standard types are included (`stellar`/`unknown` are excluded, if present).
- **Multiplier** = the product over the defender's types of the factor (2, ½, 0 or 1) from the attacking type's `double_damage_to`/`half_damage_to`/`no_damage_to`.

## R4. Team analysis rules (from PO)
- Weak = members with multiplier > 1. Resist = members with multiplier < 1, **including 0**.
- Major threat ⇔ Weak ≥ 2 ∧ Weak > Resist.
- Not covered = defending types T such that no member type A has a multiplier of 2 for A→T.
- These were verified against the mockup team: Major threats = [Rock], Not covered = [Normal, Ghost, Electric, Psychic, Dragon, Dark].

## R5. Text normalisation
- Display name comes from the species' English `names` entry (e.g. "Mr. Mime", "Nidoran♀", "Farfetch’d").
- Genus comes from the English `genera` entry.
- Flavour text is the English `firered` entry, falling back to the first English entry. `\f`, `\n` and soft hyphens are replaced with spaces/nothing, and "POKéMON" becomes "Pokémon".
- Abilities are title-cased from their slug ("solar-power" → "Solar Power"), with "(hidden)" when `is_hidden`.
- Height is in decimetres ÷10 → m, and weight is in hectograms ÷10 → kg.

## R6. Routing & persistence
- Use hash routing (`#/`, `#/pokemon/6`, `#/type/electric`, `#/compare?left=25&right=26`, `#/team`, `#/team/analysis`). It needs no server rewrite rules, and back and forward work.
- The team is stored in `localStorage` key `kanto-team-v1` as `{name, members:[ids]}`. Invalid, duplicate or out-of-range ids, and anything beyond 6 members, are dropped on load.

## R7. Visual design
- Follow the mockups: a warm off-white background (#f4efe8), white rounded cards (radius ~24px), heavy tight display headings with a coral dot accent (#e9765b), a mono uppercase eyebrow, black pill navigation, and standard type colours.
- Fonts use system stacks only (no web fonts available): `"Inter", system-ui, ...` and `ui-monospace, ...`.
