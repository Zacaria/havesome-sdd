# Data model

## RunRequest

| Field | Constraint |
| --- | --- |
| label | Required, 1–60 characters after trimming |
| case | Required runner case ID |
| harness | Required runner harness ID |
| approach | Required runner approach ID |
| model | Required runner model ID. The picker offers active models matching the selected harness |
| protocol | Fixed to `one-shot` for this page |

Catalog records use an ID and display name. Model records additionally have
a harness ID and status. The runner persists accepted runs, assigns their IDs,
and controls their execution lifecycle.
