# Research: Kanto Team Planner

## R1 Stack
- **Decision**: Vanilla JS SPA plus a zero-dependency Node 22 server.
- **Rationale**: The npm registry is unreachable (`npm view` times out), so frameworks can't be installed. Six screens are small enough for vanilla JS. Node 22 provides `fetch` and `node --test`.
- **Alternatives**: React/Vite (can't install); Python http.server (Node is better for sharing logic with the browser).

## R2 Data access
- **Decision**: On startup the server builds the dataset: `/pokemon/{1..151}`, `/pokemon-species/{1..151}` and `/type/{1..18}` (concurrency 10, 3 retries). It normalises them into one JSON, caches it in memory and in `data/kanto.json`, and serves it at `GET /api/dataset`. If PokéAPI is down, it serves the file cache if present, otherwise 503 (the client shows an error with Retry, and the server retries the build on the next request).
- **Rationale**: One request on the client makes search/filter instant. The browser never depends on port 8000 being reachable.
- **Alternatives**: The browser calls PokéAPI directly (CORS is OK, but 300+ requests and coupling to the host).

## R3 Typing rules
- **Decision**: Use `pokemon.types` and `type.damage_relations` only. Ignore `past_types` and `past_damage_relations` (PO).
- Standard type order = PokéAPI type id 1..18 (normal, fighting, flying, poison, ground, rock, bug, ghost, steel, fire, water, grass, electric, psychic, ice, dragon, dark, fairy). This matches the mockup filter order and "THE TYPE GUIDE / 13" for Electric.

## R4 Artwork
- **Decision**: `sprites.other["official-artwork"].front_default`, falling back to `front_default`. URLs are rewritten to a relative `/media/...` path proxied by the server. A placeholder SVG is used on error.

## R5 Display names and text
- Names come from `species.names` (language `en`), e.g. "Mr. Mime", "Nidoran♀", "Farfetch’d". Genus comes from `species.genera` (en). Description: the first `en` flavor text, with whitespace, `\f` and soft hyphens normalised. Abilities: the English ability name is derived from the slug by title-casing ("solar-power" → "Solar Power"), with " (hidden)" appended when `is_hidden`. Height is in dm → m (1 decimal), weight is in hg → kg (1 decimal).

## R6 Routing
- **Decision**: History API paths with server SPA fallback: `/`, `/pokemon/:id`, `/type/:name`, `/compare?left=:id&right=:id`, `/team`, `/team/analysis`.

## R7 Fonts
- **Decision**: System font stacks (`Inter, "Helvetica Neue", Arial, sans-serif`; mono `ui-monospace, "Liberation Mono", monospace`). No web fonts (offline).

## R8 Description source
- **Decision**: English flavour text preferred in version order Y → X → Omega Ruby → Alpha Sapphire → FireRed → LeafGreen, falling back to the latest English entry. "POKéMON" is normalised to "Pokémon". This matches the mockup text for Charizard.
