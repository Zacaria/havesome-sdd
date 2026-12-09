# Data Model

- Pokémon has a unique integer ID from 1–151, a display name, one or two type names, six stat values, and optional measurements and abilities.
- A type has a name and arrays of targets grouped by offensive and defensive effectiveness.
- The active team stores an ordered list of up to six unique valid IDs.
- The comparison stores two independently selected IDs.
- Team weakness counts are derived from defensive factors. Each member counts once per attacking type, including at 4×.
