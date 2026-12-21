# Gym Team Tester — design

## Intent

Pokémon trainers want to rehearse a gym fight before doing it for real. They build one team
(up to six of the 151 original Pokémon, up to four moves each), send it to the battle simulator
against one of the eight Kanto gym leaders, watch the run progress, then read how it went: wins /
losses / draws and every battle turn by turn. They tweak the team and run again. Success = a
trainer can iterate quickly on a team and understand *why* it wins or loses.

## Goals

- Team builder: pick up to 6 distinct Pokémon of the 151; for each pick 1–4 distinct moves from its
  Red/Blue learnset (level-up + machine). Show each Pokémon's types and six base stats, and each
  move's type and power (plus accuracy and damage class, which the simulator uses).
- One team, kept in the browser (localStorage), survives a reload; trainer edits it and resubmits.
- Launch a simulation: team name (1–20 chars), gym leader (the 8 from `GET /v1/opponents`, badge
  order), battles 1–100 (default 20).
- Follow a simulation live: status (queued / running / done / cancelled), progress `finished/total`,
  running wins/losses/draws and the battle list growing as battles finish. Cancel while queued/running.
- Results: wins/losses/draws, per-battle row (winner, turns, survivors, KOs per member), and a battle
  page showing the two leads and the log turn by turn in readable sentences, with HP shown.
- Simulations page: every simulation the simulator currently holds, newest first; each opens its page.

## Non-goals

- Levels: every member is always sent at `level: 50`. No level control anywhere.
- The app stores no simulations or battle logs. The simulator is the only record; after a simulator
  restart/reset the list is whatever it returns (possibly empty).
- No copying a team from a past simulation; no multiple saved teams; no accounts.
- No admin controls (clock speed/advance) in the UI.

## Anti-goals

- Anything needing the internet at runtime (CDN fonts, scripts, images, npm installs at start).
- Sending data the simulator rejects: the UI prevents duplicates, empty move lists, etc., and shows
  the simulator's `message` if a 422 still happens.
- Showing stale/wrong state when the clock is sped up or jumped forward: the UI must reflect whatever
  the simulator reports on each poll (it may jump from queued straight to done).

## Constraints

- PokéAPI at `http://localhost:8000/api/v2/`, simulator at `http://localhost:8100` (see
  `/opt/simulator/API.md`). Both offline. `/app/start.sh` starts the app on port 3000.
- Node 22 available; no internet, so no npm dependencies.
- Data as PokéAPI gives it today: current `types` (e.g. Clefairy = fairy), current base stats
  (ignore `past_types` / `past_stats`) — matches the simulator using today's type chart.
- Sprites are served by PokéAPI at `/media/sprites/pokemon/<id>.png` — usable offline.

## Approaches

1. **Small Node server (no deps) + plain-JS SPA — chosen.** One process on :3000 serves static files,
   proxies `/api/pokeapi/*` → :8000 and `/api/sim/*` → :8100, and serves a pre-assembled Pokédex
   (`/api/pokedex`: 151 Pokémon with types, stats, sprite, learnset move names; `/api/moves`: the 163
   moves with type/power/accuracy/damage class) built once from PokéAPI on first request and cached in
   memory. The browser only talks to :3000. No build step.
2. Static page calling :8000/:8100 directly — simplest, but ~300 requests per visitor and the browser
   is coupled to the backends' addresses.
3. React/Vite — needs packages and a build; risky offline, no real benefit at this size.

PO had no preference; option 1 is the builder's call.

## Decided how

- Navigation has exactly two entries: **Team** (`/`) and **Simulations** (`/simulations`). Real paths
  (History API); the server answers every non-API, non-asset path with `index.html`.
  - `/` — Team page: team builder **and**, on the same page, team name, opponent (gym leader) picker,
    battles field (1–100, default 20) and a Start button. On 201, go to the simulation page.
  - `/simulations` — list (id, created time, team name, opponent, status, progress, W/L/D).
  - `/simulations/<id>` — live status, progress bar, cancel button, results summary, battle table.
  - `/simulations/<id>/battles/<n>` — turn-by-turn battle.
- Live updates: poll `GET /v1/simulations/<id>` about every 1 s while status is queued/running; stop
  when done/cancelled. The list page polls too while any item is active.
- Member payload: `{species, level: 50, types, stats{hp, attack, defense, special-attack,
  special-defense, speed}, moves[{name, type, power, accuracy, damage_class}]}` straight from PokéAPI.
- Team in localStorage: team name + ordered members (species + chosen move names). Team order is
  the order members were added (first added leads); there is no reorder control. Members can be removed.
- Battles: fetch `GET /v1/simulations/<id>/battles/<n>` when opened (only for finished battles).

## Left to the builder

Visual style and layout, wording of event sentences, how the Pokémon picker searches/filters, error
display, test approach.
