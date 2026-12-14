# Research

- Use live catalogs at `/v1/cases`, `/v1/harnesses`, `/v1/approaches`
  and `/v1/models`. Read-only requests confirmed each resource returns a
  plural-keyed array with IDs and names. Models carry harness and status.
- Use `POST /v1/runs` with a top-level label and nested configuration.
  Invalid requests confirmed the nested shape and the runner's error,
  field, and message fields. The runner reports a 1–60 character label limit.
- Pin protocol to `one-shot`, as confirmed by the PO. Keep the runner as the
  source of refusal reasons. The PO confirmed that the picker includes only
  active models for the selected harness.
- Use the existing same-origin proxy and plain web assets. Direct browser
  calls would depend on the runner being accessible from the operator's browser.
