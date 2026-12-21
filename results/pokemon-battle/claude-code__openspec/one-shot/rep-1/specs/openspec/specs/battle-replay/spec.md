# battle-replay Specification

## Purpose
Lets a trainer replay one finished battle of a simulation turn by turn at `/simulations/<id>/battles/<n>`, seeing both Pokémon on the field with their HP and reading what happened in each turn.

## Requirements

### Requirement: Field (R1)
The replay SHALL show a field with the current Pokémon of each side (the team and the opponent). Each one SHALL be shown with its official artwork, its English name, an HP bar and its HP as `HP <hp>/<max_hp>` (e.g. `HP 85/110`).

#### Scenario: Both sides shown
- **WHEN** the replay shows a turn where Pikachu faces Brock's Onix
- **THEN** the field shows Pikachu's and Onix's artwork, names, HP bars and `HP x/y` values

### Requirement: Turn navigation (R2)
The replay SHALL show one turn at a time and SHALL open at turn 1, with a heading `Turn <t> of <turns>` (e.g. `Turn 1 of 12`). `Previous turn` and `Next turn` buttons SHALL move by one turn and SHALL be disabled on the first and last turn respectively. The field and HP SHALL show the state at the end of the shown turn.

#### Scenario: Opens at turn 1
- **WHEN** the trainer opens the replay of a 12-turn battle
- **THEN** the heading reads `Turn 1 of 12`, `Previous turn` is disabled and `Next turn` is enabled

#### Scenario: Step forward
- **WHEN** the trainer presses `Next turn` on turn 1
- **THEN** the heading reads `Turn 2 of 12` and the field shows the state at the end of turn 2

#### Scenario: Last turn
- **WHEN** the trainer reaches turn 12 of 12
- **THEN** `Next turn` is disabled

#### Scenario: State at end of turn
- **WHEN** in the shown turn Pikachu takes 30 damage from 95 HP, and Onix faints and is replaced by Geodude (107 HP)
- **THEN** the field shows Pikachu at `HP 65/95` and Geodude at `HP 107/107`

### Requirement: Naming Pokémon in the log (R3)
The shown turn's events SHALL be listed one line each, in the order they happened. In these lines a team Pokémon SHALL be named `<Name>` and an opponent's Pokémon `<Leader>'s <Name>` (e.g. `Brock's Onix`), using English names.

#### Scenario: Opponent prefix
- **WHEN** an event concerns Onix on Brock's side
- **THEN** its line names it `Brock's Onix`

### Requirement: Event wording (R3)
With `<P>` named as above, events SHALL read: `move` `<P> used <Move>.`; `miss` `<P>'s attack missed.`; `nothing` `But nothing happened.`; `no_effect` `It doesn't affect <P>...`; `crit` `A critical hit!`; `effectiveness` above 1 `It's super effective!`, between 0 and 1 `It's not very effective...`; `damage` `<P> lost <amount> HP.`; `faint` `<P> fainted.`; `switch` `Go! <Name>!` (team) or `<Leader> sent out <Name>.`

#### Scenario: A super-effective hit
- **WHEN** a turn has Pikachu using Thunder Shock on Brock's Onix, with multiplier 2 and 23 damage
- **THEN** its lines read `Pikachu used Thunder Shock.`, `It's super effective!`, `Brock's Onix lost 23 HP.`

#### Scenario: Four times and a quarter
- **WHEN** effectiveness events with multipliers 4 and 0.25 are shown
- **THEN** they read `It's super effective!` and `It's not very effective...`

#### Scenario: Immune target
- **WHEN** a `no_effect` event targets Brock's Onix
- **THEN** it reads `It doesn't affect Brock's Onix...`

#### Scenario: Miss, crit, nothing, faint
- **WHEN** a turn has a miss by Pikachu, a critical hit, a powerless move and Brock's Onix fainting
- **THEN** the lines read `Pikachu's attack missed.`, `A critical hit!`, `But nothing happened.` and `Brock's Onix fainted.`

#### Scenario: Switches
- **WHEN** the team sends in Bulbasaur and Brock sends in Onix
- **THEN** the lines read `Go! Bulbasaur!` and `Brock sent out Onix.`

### Requirement: Battle result (R4)
The replay SHALL show the battle's result as `You won!`, `You lost.` or `Draw.`, separately from the turn's event lines, when the last turn is shown. The `end` event itself SHALL NOT produce a log line.

#### Scenario: Win shown at the end
- **WHEN** the trainer views the last turn of a battle the team won
- **THEN** `You won!` is shown apart from the event lines

#### Scenario: Not shown before the end
- **WHEN** the trainer views turn 1 of a 12-turn battle
- **THEN** no result text is shown

### Requirement: Way back to the simulation
The replay SHALL link back to its simulation at `/simulations/<id>`.

#### Scenario: Back link
- **WHEN** the trainer is on `/simulations/sim-3/battles/2`
- **THEN** a link to `/simulations/sim-3` is shown

### Requirement: Battle not found (R5)
When the simulator does not have that battle (unknown simulation, unknown battle number, or a battle not finished yet), the replay SHALL show `Battle not found` and a link to its simulation, `/simulations/<id>`.

#### Scenario: Unfinished battle
- **WHEN** the trainer opens battle 15 of a simulation that has finished 7 battles
- **THEN** `Battle not found` is shown with a link to `/simulations/<id>`
