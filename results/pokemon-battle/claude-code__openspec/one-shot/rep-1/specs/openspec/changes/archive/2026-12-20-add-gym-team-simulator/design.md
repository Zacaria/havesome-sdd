# Design

## Context

`/app` is empty apart from OpenSpec. The runtime has Node.js 22 and no internet access, so npm packages cannot be relied on. Two local services already exist (see proposal.md):

- **PokéAPI copy** at `http://localhost:8000/api/v2/`: 151 Pokémon, 163 moves, 18 types. Red/Blue learnsets only. Artwork at `/media/sprites/pokemon/other/official-artwork/<id>.png`. English names live on `pokemon-species/<id>` (`names`) and `move/<id>` (`names`), not on `pokemon/<id>`. It sends CORS headers.
- **Battle simulator** at `http://localhost:8100` (`/opt/simulator/API.md`). It stores everything in memory, plays one simulation at a time (FIFO), and has a clock that may run fast or be advanced. Battle logs refer to Pokémon and moves by slug. Its 422 errors carry a `message`.

## Goals / Non-Goals

**Goals:**
- Zero third-party dependencies: `node server.mjs` is the whole runtime.
- A single origin for the browser (port 3000), so the app does not depend on how the backends' hosts and ports appear to the browser.
- Pure, unit-testable modules for every rule with exact wording or arithmetic: search matching, formatting, start-button reasons, payload building, score/verdict/MVP, replay state and event wording.

**Non-Goals:**
- No server-side persistence of simulations or teams.
- No front-end framework or build step.

## Decisions

1. **Node HTTP server (`server.mjs`) with three duties.**
   - Serve static files from `public/`. Any route without a file extension (`/`, `/simulations`, `/simulations/<id>`, `/simulations/<id>/battles/<n>`) returns `public/index.html`, so deep links survive a reload.
   - Proxy `/sim/*` to the simulator (`SIMULATOR_URL`, default `http://localhost:8100`) and `/media/*` to PokéAPI (`POKEAPI_URL`, default `http://localhost:8000`). Method, body, status and JSON pass through unchanged. If the upstream cannot be reached, answer `502 {"error":"upstream_unreachable"}`, which the client maps to `Could not reach the battle simulator.`
   - Expose a small catalog API built from PokéAPI and cached in memory. The data is frozen, so the cache never expires and failed fetches are not cached:
     - `GET /api/pokemon` → `[{id, slug, name}]` for #1–#151 (English name from the species). This is all the search needs.
     - `GET /api/pokemon/<slug>` → `{id, slug, name, types[], stats{six}, artwork, moves:[{slug, name, type, power, accuracy, damage_class}]}`. The moves are those with a `red-blue` version-group detail, sorted by English name.
     - `GET /api/names` → `{pokemon: {slug: name}, moves: {slug: name}}`, used by the opponent preview and the replay (opponent species and moves are named by slug).

   *Alternative considered:* the browser calling PokéAPI directly. Rejected because the search would need 151 species requests per browser, and a learnset would need dozens of move requests per member. Doing it once on the server is faster and simpler.

2. **Front end: vanilla ES modules with a tiny router.** `public/index.html`, `public/styles.css` and `public/js/` contain `app.js` (router and navigation), one module per page (`builder.js`, `simulation.js`, `history.js`, `replay.js`) and `lib/` with the pure logic (`format.js`, `team.js`, `results.js`, `replay-log.js`). `lib/` modules have no DOM access, so `node --test` can import them. Links are ordinary `<a href>`, intercepted for `history.pushState`.

3. **Draft team in `localStorage`** under the key `gym-tester.team.v1`: `{name, members:[{slug, moves:[slug]}], opponent, battles}`. The builder re-fetches the details by slug on load. The opponent and battle count are kept too, for convenience.

4. **Enriched payload built in the browser** (`lib/team.js#buildPayload`) from the cached `/api/pokemon/<slug>` details. Level is fixed at 50, and power, accuracy and damage class are passed through as PokéAPI gives them (`null` kept).

5. **Polling, not push.** The simulation page polls `GET /sim/v1/simulations/<id>` every 1 s while the simulation is `queued` or `running`, and stops when it is done or cancelled, or when the page is left. The history page polls `/sim/v1/simulations` every 1 s only while some entry is active. One second keeps the page within the "at least every 2 s" rule even when the simulator clock is sped up.

6. **Results arithmetic** (`lib/results.js`): win rate = wins / finished battles, as a percentage rounded half up (`Math.floor(x*100/n + 0.5)` on integers, so 12.5% gives 13%). Verdict only when status is `done`: rate ≥ 70 → `Ready for <Leader>!`, otherwise `Not ready yet.` MVP = the highest sum of `kos` over the finished battles, with ties going to the earlier team member. The count is written `1 KO` when it is one and `<n> KOs` otherwise.

7. **Replay state** (`lib/replay-log.js`): start from `start.team` and `start.opponent`, then apply events turn by turn. `damage` sets the target's hp, `switch` replaces that side's current Pokémon, `faint` sets hp to 0. The field for turn *t* is the state after all events of turns 1..*t*. Each event becomes its line through the R3 table. `end` produces no line, and R4's result text is shown on the last turn.

8. **Member reordering** with `↑`/`↓` buttons on each card (the order is the battle order). Several simulations may be started one after another; the simulator queues them.

## Risks / Trade-offs

- [The first catalog request is slow: about 151 species requests plus up to about 163 moves] → Fetch with limited concurrency, warm the cache in the background at server start, and keep it for the process lifetime.
- [The simulator restarts and loses simulations] → Accepted by the PO. The history simply shows what is left, and an old URL shows `Simulation not found`.
- [A sped-up simulator clock finishes a run between polls] → Each poll renders the whole state from the latest response, so skipped intermediate states do no harm.
- [A new browser ships with no stored team] → Defaults: `My team`, Brock, 20 battles.

## Migration Plan

New app; nothing to migrate. Deploy by running `/app/start.sh`, which runs `node /app/server.mjs` with `PORT=3000`.
