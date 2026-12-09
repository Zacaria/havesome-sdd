# Research

- The frozen API serves default Pokémon, type relations, and official artwork on port 8000. Verified entries include Bulbasaur and Fairy.
- Use Node's built-in HTTP server and browser modules. The catalog is small and the environment can run the app without installing dependencies.
- Use a same-origin API adapter to normalize data and serve artwork. This keeps browser requests on port 3000, including when accessed through a forwarded port.
