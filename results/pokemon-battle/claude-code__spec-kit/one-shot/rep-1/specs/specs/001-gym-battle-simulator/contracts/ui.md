# UI contract

## Routes (hash)
| route | screen |
|---|---|
| `#/` | Team builder (+ gym leader picker, Battles field, Start) |
| `#/simulations` | History — heading "All simulations from the simulator, newest first." |
| `#/simulations/{id}` | Simulation: status, progress "N of M battles finished", W/L/D, win rate, KO totals, battle list, Cancel (queued/running), "Use this team" |
| `#/simulations/{id}/battles/{n}` | Battle viewer, turn 1 |
| `#/simulations/{id}/battles/{n}/turns/{t}` | Battle viewer at turn t |

## Rules
- Builder: search by name or number over 151; card shows picture, #, name, type badges, six base stats. Max 6, unique species; members can be moved up/down and removed. Level 50 shown, not editable.
- Move picker per member: red-blue pool sorted by English name; each row shows name, type, power, accuracy, category; "—" for null. Max 4, no duplicates.
- Battles field: label "Battles", number input, default 20, 1–100 integers; invalid → inline error, Start disabled.
- Team name: 1–20 chars.
- Start errors from simulator shown with message; field-mapped errors highlight the member/move.
- Battle viewer: leads with HP; lines for the current turn; "Turn t of T"; Previous disabled on turn 1, Next disabled on turn T; back link to the simulation.
- Event lines: `move` "{Side} {Name} used {Move}." · `miss` "{Name}'s attack missed!" · `nothing` "But nothing happened." · `no_effect` "It doesn't affect {Name}…" · `crit` "A critical hit!" · `effectiveness` ≥2 "It's super effective! (×m)", <1 "It's not very effective… (×m)" · `damage` "{Name} lost {amount} HP ({hp}/{max_hp})." · `faint` "{Name} fainted!" · `switch` "{Side} sent out {Name} ({hp}/{max_hp} HP)." · `end` "You won!" / "{Leader} won." / "It's a draw."
  (Side = "Your" / "{Leader}'s")
