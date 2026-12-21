# Gym Team Tester — Design

## Intent

Pokémon trainers want to test a team before challenging a Kanto gym leader. They build a team of
up to six of the 151 original Pokémon with up to four moves each, send it to the battle simulator
against a gym leader, watch the run, and read the results: how many battles they won and how each
battle went, turn by turn. They can come back to any past simulation.

Success: a trainer can build a team, run it, follow it live, and understand exactly why they won or
lost each battle, all offline.

## Goals

- Team builder showing each Pokémon's types and six base stats and each move's type and power.
- Start a simulation against one of the eight gym leaders with a chosen number of battles.
- Follow a simulation while it is queued/running; cancel it.
- Results: win/loss/draw counts, a row per battle, and a turn-by-turn log per battle.
- A list of every past simulation, each re-openable.

## Non-goals / anti-goals

- **No server-side store of our own** (no database, no files) duplicating simulations or battle logs.
  The simulator is the record of simulations. If the simulator restarts, its history is gone; that is
  accepted.
- No internet at use time: nothing may be loaded from a CDN or remote host.
- No choosing levels, natures, items, EVs/IVs.
- No multiple saved teams.

## Constraints

- PokéAPI (frozen copy): `http://localhost:8000/api/v2/` — 151 Pokémon, 163 moves, sprites at
  `/media/sprites/pokemon/<id>.png`. Each Pokémon's `moves` list is its Red/Blue learnset. English
  display names come from `pokemon-species/<id>.names` and `move/<id>.names` (language `en`).
- Simulator: `http://localhost:8100`, spec in `/opt/simulator/API.md`. Its clock can be sped up
  (`SIMULATOR_SPEED`) or advanced (`/_admin/advance`), so the UI must not assume real-time durations.
- No npm packages can be installed (offline). Node 22 built-ins and plain browser JS/CSS/HTML only.
- `/app/start.sh` starts the app on port 3000.

## Approaches considered

- **A. Node server + SQLite store** that syncs simulations in the background. Rejected by the PO:
  no store of our own; the simulator keeps simulations.
- **B. Plain-JS single page served by a tiny Node server (chosen).** The page talks to PokéAPI and
  the simulator; the team lives in `localStorage`. The Node server only serves static files and
  passes requests through to the two local services (pure proxy, no storage) so the browser only
  ever talks to port 3000. Builder's call, on top of the "how is your call" from the PO.
- **C. React/Vite etc.** Impossible offline (cannot install).

## Rules decided by the PO

### Team (kept in the browser)
- Exactly one team: name, up to six members, each with up to four moves. Persisted in the browser
  (`localStorage`) and survives reload.
- Members chosen from the 151 original Pokémon; no duplicate species (simulator rule).
- Every member is sent at **level 50**; the trainer does not choose level.
- The builder shows each Pokémon's types and six base stats (hp, attack, defense, special-attack,
  special-defense, speed) and each move's type and power (power `null` shown as "—").
- Members are sent with PokéAPI data exactly: `species` slug, current `types` in slot order, base
  `stats`, and per move `name` slug, `type`, `power`, `accuracy`, `damage_class`.

### Starting a simulation
- Gym leader picker: the eight opponents from `GET /v1/opponents`, in badge order.
- A number field labelled **"Battles"**, default 20, range 1–100.
- A **Start simulation** button. It is **disabled** when the team is empty or a member has no moves,
  with the reason shown next to it: `Add a Pokémon to start.` or `Pikachu needs at least one move.`
  (the first such member in team order, English display name).
- For any other refusal by the simulator (422), show its `message` under the button and stay on
  the page.

### Simulation page
- Shows status, progress, and results growing as battles finish; updates live while queued/running.
- A **Cancel** button shows while status is `queued` or `running`; it calls the simulator's cancel,
  battles already finished are kept. No Cancel button once `done` or `cancelled`.

### Battle replay
- One turn at a time. Opens at `Turn 1 of 12` (12 = the battle's turn count).
- **Previous turn** / **Next turn** buttons move by one turn; Previous is disabled at turn 1, Next at
  the last turn.
- The field (each side's Pokémon on the field and its HP / max HP) reflects the **end of the shown
  turn**, computed by replaying `start` plus every event up to and including that turn.
- The shown turn's lines follow the wording below.
- Outcome wording, exact: `You won!`, `You lost.` or `Draw.` It appears **only when the shown turn is
  the last turn** (in the header and as the last line); on earlier turns no outcome is shown anywhere.

### Simulations list
- Newest first (simulator order). Each row: team name, leader name, status, win rate once at least
  one battle is finished, and a link to its page.
- When empty: `No simulations yet.` with a link back to the team page.

### Battle log wording
Team Pokémon are named plainly (`Pikachu`); opponent Pokémon as `<Leader>'s <Pokémon>`
(`Brock's Onix`). Names are English display names. One line per event, in order:

| event | line |
|---|---|
| `move` | `Pikachu used Thunder Shock.` / `Brock's Onix used Tackle.` |
| `effectiveness` > 1 | `It's super effective!` |
| `effectiveness` < 1 | `It's not very effective...` |
| `no_effect` | `It doesn't affect <target>...` (target = the Pokémon in front of the attacker) |
| `crit` | `A critical hit!` |
| `miss` | `<name>'s attack missed.` (e.g. `Brock's Onix's attack missed.`) |
| `nothing` | `But nothing happened.` |
| `damage` | `<name> lost X HP.` |
| `faint` | `<name> fainted.` |
| `switch` (opponent) | `Brock sent out Onix.` |
| `switch` (team) | `Go! Bulbasaur!` |

## Builder's calls (proposed by me, not objected to)

- **Pages** (hash routes in one page): Team (`#/`), Simulations list (`#/simulations`),
  Simulation (`#/simulations/<id>`), Battle (`#/simulations/<id>/battles/<n>`). A top nav links Team
  and Simulations.
- **Team page layout:** team name field (1–20 chars, default "My team"), six slots; each slot shows
  sprite, name, types, stats and its moves with type and power; a searchable picker of the 151
  Pokémon (sprite, name, types, stats); a move picker per member from its learnset, showing type,
  power (and accuracy, damage class). Remove member / remove move. Members stay
  in the order they were added (not reorderable); new moves are appended. Below: leader picker,
  Battles, Start simulation, reason/error area.
- After a successful Start, navigate to the new simulation's page.
- **Win rate** = wins / finished battles, whole percent (e.g. `65%`).
- **Live updates:** poll `GET /v1/simulations/<id>` about every second while queued/running; stop
  when done/cancelled or the page is left.
- **Simulation page:** team name, leader + badge, status, progress `7 / 20`, wins/losses/draws, win
  rate; a table of finished battles (n, winner, turns, survivors, KOs) each linking to its battle page.
  Shows the team that was sent. An **Edit & re-run** button loads this simulation's team into the
  builder (replacing the current team, after a confirm) and goes to the Team page.
- **Battle page:** header with battle number and leader; the field shows both sides' current Pokémon (sprite, name, HP bar and `hp / max_hp`).
  On turn 1 the lines start with the leads (`Go! Pikachu!`, `Brock sent out Geodude.`); the `end`
  event on the last turn is rendered as the outcome line. A link back to the simulation.
- **Simulator unreachable:** a plain notice `Can't reach the battle simulator.` with a Retry button,
  wherever simulator data is needed; Start simulation shows the same text under the button.
- PokéAPI data (151 Pokémon + their learnable moves) is fetched by the page and cached in
  `localStorage`/memory so the builder is fast after first load.
- Proxy routes on the Node server: `/api/pokeapi/*` → `localhost:8000/api/v2/*`, `/media/*` →
  `localhost:8000/media/*`, `/api/sim/*` → `localhost:8100/*`. Upstream URLs configurable by env vars.
- Tests: Node's built-in `node:test` for pure logic (log wording, payload building, win rate) and
  Playwright (available at `/opt/e2e`) for end-to-end checks against the real local services.

## Left to the builder

Visual styling, exact component structure, caching details, test layout.
