# Integration Research

## Offline catalog

Use Pokémon list entries 1–151, individual species records and move records. Species details supply ordered type slots, named base stats, and version-specific learnsets. Retain any learn method within `red-blue`. Map move records to the simulator fields while preserving nullable power and accuracy. Use the frozen catalog's locally hosted artwork.

## Simulator lifecycle

Use the reported progress and status for every refresh. The documentation specifies a separate clock and FIFO queue, so elapsed browser time cannot estimate battle progress reliably. Poll a single request at a time until the run is terminal and fetch individual transcripts on demand. The history endpoint returns newest first. The simulator alone retains runs.

## Deployment

Use a same-origin relay to work when the browser runs outside the host network namespace. The relay uses fixed local upstreams and only routes needed by the interface. A dependency-free runtime supports offline startup.
