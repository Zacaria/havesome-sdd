# Data model: Start a run

## NewRunRequest (form → app → runner)
| Field | Form name | Runner path | Rule |
|---|---|---|---|
| label | `label` | `label` | required, 1–60 chars (runner enforces; input has `required maxlength=60`) |
| case | `case` | `config.case` | catalogue case id |
| harness | `harness` | `config.harness` | catalogue harness id |
| approach | `approach` | `config.approach` | catalogue approach id |
| model | `model` | `config.model` | active model id of that harness |

`protocol` not sent (runner default `one-shot`).

## Catalogue (from runner)
`{ cases: [{id,name}], harnesses: [{id,name}], approaches: [{id,name}], models: [{id,name,harness,status}] }`. Offered models = `status === 'active'` and `harness === selected harness`, runner order.

## Selection (form state)
`{ label, case, harness, approach, model }`. Default (R2.3): `label ''`, first case/harness/approach, first offered model of that harness. A submitted value is kept if it is in the offered list, otherwise the default is used.

## Refusal (runner 4xx)
`{ error: code, message: text, field: name|null }` → message shown verbatim in the alert.
