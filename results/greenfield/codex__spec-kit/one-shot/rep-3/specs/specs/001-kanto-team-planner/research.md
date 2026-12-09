# Research

- **Runtime**. Use Node's built-in HTTP server and browser modules, since the runtime is present and installation would add a dependency. A frontend bundler is unnecessary for these views.
- **Data**. Use the per-ID Pokémon and type resources. The local service returns default types, stats and six damage-relation lists. A same-origin server adapter avoids browser cross-origin and hostname dependencies.
- **Artwork**. Verified that the snapshot serves official artwork from a local media path. Serve these files through the same origin. Use a sprite when artwork is absent.
- **Persistence**. Use browser storage, since a single team requires no accounts or shared database.
