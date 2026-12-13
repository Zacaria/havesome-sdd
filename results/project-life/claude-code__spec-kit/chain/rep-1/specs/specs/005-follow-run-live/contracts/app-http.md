# Run control HTTP — changes in ticket 5

## `GET /runs/{id}` (changed)
After `<dl class="run-details">`, inside `#run`:
```html
<section class="timeline" aria-label="Timeline"><h2>Timeline</h2>
<table class="phases"><thead><tr><th scope="col">Phase</th><th scope="col">Started</th><th scope="col">Took</th></tr></thead><tbody>
<tr class="phase phase-{state}" data-phase="{name}"><th scope="row">{label}</th><td class="phase-start"><time datetime="{started_at}">{HH:MM:SS}</time></td><td class="phase-value">{value}</td></tr>
… always 4 rows: queued, build, session, verify …
</tbody></table>
<p class="failure-reason">Reason: {reason}</p>   <!-- only for a failed run with a reason -->
</section>
```
`#run` carries `data-status="{status}"`; when `done`/`failed`, `run-page.js` does not poll.

## `GET /api/runs/{id}` (changed)
`{ "run": RunView }` now also has `phases: [{name, started_at, ended_at}]` and `failure: {phase, reason} | null`.

## Live refresh
- `/` polls `/api/runs` every 2 s (was 3 s).
- `/runs/{id}` polls `/api/runs/{id}` every 2 s until the status is `done` or `failed`, then stops.
