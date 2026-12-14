# Design decisions

- Use the runner catalog so each selectable harness receives a Settings field. An absent override resolves to 95%.
- Use atomic JSON file replacement and serialize edits to preserve overrides when two operators save different harnesses.
- Use the server's existing per-harness start queue for both new runs and retries. Return a short-lived single-use confirmation tied to the action and current threshold.
- Use the browser's confirmation prompt in both flows so dismissal leaves the underlying form or detail page in place.
