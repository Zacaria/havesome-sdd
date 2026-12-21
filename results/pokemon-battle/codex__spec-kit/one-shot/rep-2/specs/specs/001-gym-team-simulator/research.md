# Research

- **Catalog and artwork** — Read the frozen catalog and its local sprite URLs. Direct external references would break the offline requirement.
- **Simulation progress** — Poll one authoritative run. A local timer would drift under acceleration and jumps, and the simulator contract does not expose a stream.
- **History** — Request it from the simulator whenever the user opens History. The simulator owns retention and battle logs.
- **Submission defaults** — Use level 50, a suggested team name, and a configurable battle count initially set to 20, consistent with the simulator example. Send the original numerical values without client-side battle calculations.
