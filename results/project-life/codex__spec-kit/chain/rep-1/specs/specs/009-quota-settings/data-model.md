# Data model

A quota setting associates a runner harness identifier with a whole percentage from 0 to 100. Only overrides are stored. Missing overrides resolve to 95%.

A pending confirmation records the action, its run configuration, and the warning threshold. It expires after five minutes. A matching submission consumes it once quota can be evaluated. A changed threshold can require a new confirmation.
