# Gym Trials design

Trainers build a team and test it before a Kanto gym challenge. The builder offers the original 151 species, type and six base stats, and up to four distinct moves from each species' PokéAPI learnset, with type and power shown. Teams have up to six unique members. Each submitted member has at least one move and is always level 50. Trainers name the team, select a leader, and request 1–100 battles.

The simulation view reads reported status and progress and shows finished battle outcomes and ordered turn logs. History comes directly from the simulator and links to individual runs. The simulator is the sole store for simulations and logs.

## Approaches

A same-origin app with a thin proxy uses the existing services directly and works from a remote browser without requiring its localhost to host those services. Direct browser requests would require access to both service ports. A separate results database would duplicate the simulator's ownership. Use a dependency-free Node server on port 3000, serving a responsive browser UI and proxying the two local services.
