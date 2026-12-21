# simulation-run Specification

## Purpose
Shows one simulation at `/simulations/<id>` while it runs and after it ends: its status and progress, the score, verdict and MVP, and the list of finished battles leading to their replays, with the option to cancel it.

## Requirements

### Requirement: Status and progress (S1, S2)
The simulation page SHALL show the team name, the opponent (`<Leader> — <Badge>`) and the status: `Queued`, `Running <finished>/<total>` (e.g. `Running 7/20`), `Done` or `Cancelled`. It SHALL show a progress bar of finished battles out of the total. While the simulation is queued or running, the page SHALL refresh it from the simulator at least every 2 seconds without a reload, and stop refreshing once it is done or cancelled.

#### Scenario: Queued
- **WHEN** the simulator reports the simulation `queued`
- **THEN** the status reads `Queued` and the progress bar is empty

#### Scenario: Running updates live
- **WHEN** the simulation is running and its finished count goes from 7 to 8 of 20
- **THEN** within 2 seconds the status changes from `Running 7/20` to `Running 8/20` and the progress bar grows, with no reload

#### Scenario: Done
- **WHEN** all battles are finished
- **THEN** the status reads `Done`, the progress bar is full and the page stops refreshing

### Requirement: Cancel (S3)
While the simulation is queued or running, the page SHALL offer a `Cancel` button that cancels it in the simulator. A cancelled simulation SHALL show the status `Cancelled`, keep its finished battles listed and show no verdict. The button SHALL NOT be offered once the simulation is done or cancelled.

#### Scenario: Cancel while running
- **WHEN** the trainer presses `Cancel` while 5 of 20 battles are finished
- **THEN** the status reads `Cancelled`, battles 1 to 5 stay listed and no verdict is shown

#### Scenario: Not offered when done
- **WHEN** the simulation is done
- **THEN** no `Cancel` button is shown

### Requirement: Score and verdict (S4)
Once at least one battle is finished, the page SHALL show `Won <wins> of <finished>` and the win rate (wins / finished battles, as a G6 percentage). When the simulation is done, the page SHALL show the verdict `Ready for <Leader>!` if the win rate is 70% or more, otherwise `Not ready yet.`. No verdict SHALL be shown before it is done or when it is cancelled.

#### Scenario: Score while running
- **WHEN** 13 of the 20 finished battles were won
- **THEN** the page shows `Won 13 of 20` and `65%`

#### Scenario: Ready
- **WHEN** a simulation against Brock is done with 14 wins of 20 (70%)
- **THEN** the verdict reads `Ready for Brock!`

#### Scenario: Not ready
- **WHEN** a simulation is done with 13 wins of 20 (65%)
- **THEN** the verdict reads `Not ready yet.`

#### Scenario: Nothing finished yet
- **WHEN** no battle is finished
- **THEN** no score, win rate or verdict is shown

### Requirement: Battle list (S5)
The page SHALL list every finished battle in order, adding battles as they finish. Each entry SHALL show `Battle <n>`, the outcome `Won`, `Lost` or `Draw`, the turns (`12 turns`) and the team members still standing (`3 left`), and SHALL link to `/simulations/<id>/battles/<n>`.

#### Scenario: Entry
- **WHEN** battle 1 was won in 12 turns with 3 team members standing
- **THEN** its entry reads `Battle 1`, `Won`, `12 turns`, `3 left` and links to `/simulations/<id>/battles/1`

#### Scenario: Grows while running
- **WHEN** battle 8 finishes while the page is open
- **THEN** a `Battle 8` entry appears without a reload

### Requirement: MVP (S6)
Once at least one battle is finished, the page SHALL show an MVP line naming the team member with the most KOs summed over the finished battles, as `<Name> — <n> KOs` (e.g. `Pikachu — 14 KOs`). On a tie, the member earlier in the team wins. A count of one reads `1 KO`.

#### Scenario: Most KOs
- **WHEN** Pikachu has 14 KOs and Bulbasaur 9 over the finished battles
- **THEN** the MVP line reads `Pikachu — 14 KOs`

#### Scenario: Tie
- **WHEN** Bulbasaur (first in the team) and Pikachu both have 5 KOs
- **THEN** the MVP line names Bulbasaur

#### Scenario: Single KO
- **WHEN** the best member has 1 KO
- **THEN** the MVP line reads e.g. `Pikachu — 1 KO`

### Requirement: Simulation not found (S7)
When the simulator does not know the id, the page SHALL show `Simulation not found` and a link to the team builder (`/`).

#### Scenario: Unknown id
- **WHEN** the trainer opens `/simulations/sim-999` and the simulator answers 404
- **THEN** `Simulation not found` is shown with a link to `/`

### Requirement: Simulator unreachable
When the simulator cannot be reached, the page SHALL say `Could not reach the battle simulator.` and, while the simulation was still queued or running, keep trying at the usual refresh interval.

#### Scenario: Temporary outage
- **WHEN** a refresh fails because the simulator is down, and the next refresh succeeds
- **THEN** the message is shown, then removed, and the page shows the latest state
