# Research

Runner records already return `retry_of` and `retried_by`. Seeded examples include a successful retry and a retry that also failed. The runner responds with `409 not_failed` for a completed run and `409 already_retried` for a failed run with a successor. Delegate creation to the native retry endpoint so the runner owns configuration copying and lineage.
