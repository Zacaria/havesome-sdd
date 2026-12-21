# Data Model

| Entity | Fields and relationships |
|---|---|
| Species | ID 1–151, slug, ordered types, six base stats, artwork, move references. Each move reference is eligible if a learn detail has version group `red-blue`. |
| Move | Slug, type, nullable power and accuracy, damage class. |
| Draft | Team name, ordered unique species with ordered unique moves, opponent ID, battle count. Up to six members and four moves per member. |
| Submitted team | 1–20 character name, 1–6 members, 1–4 moves per member, level 50, type slots and base stats. |
| Opponent | Simulator ID, name, badge, badge order, and team. |
| Simulation | ID, submitted team, opponent, simulator timestamps, total and finished counts, status, result totals and ordered battle summaries. Queued and running states can transition to terminal done or cancelled states. |
| Battle | 1-based number, opening matchup, winner, turn count, and ordered turns containing ordered simulator events. |
