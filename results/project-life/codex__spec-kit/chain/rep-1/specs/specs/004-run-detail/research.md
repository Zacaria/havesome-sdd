# Research

Read-only checks confirmed that the runner returns a bare run object from its detail endpoint and 404 for an unknown ID. The installed runner API contract specifies a 201 response containing the newly created run. Forward the returned identity without attempting to infer it from labels or list order.
