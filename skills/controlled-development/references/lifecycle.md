# Capability Lifecycle

## States

- `draft`: definition is incomplete or unapproved.
- `spec-approved`: the founder approved the current specification digest.
- `implementing`: one ordinary capability change is authorized.
- `candidate`: deterministic verification passed and awaits founder review.
- `protected`: current evidence and content baseline were approved.
- `reopened`: a protected capability has an authorized maintenance or behavior change.

## Transition rules

- Approving a definition does not authorize implementation.
- Beginning work requires current system and capability approvals.
- Approved definitions must be committed before a new implementation baseline is opened.
- Verification may create a candidate only when scope, traceability, and checks pass.
- Protection requires explicit founder confirmation after the report.
- Protected code changes require reopening or a declared shared-foundation change.
- Editing a definition invalidates its approval digest.

## Control commands

Run the packaged CLI from the project root through `.design-control/tool`.

- `validate`
- `approve-system --confirm`
- `approve-capability <id> --confirm`
- `begin <id> --reason <text> --confirm`
- `verify`
- `protect <id> --confirm`
- `reopen <id> --reason <text> --contract-impact <value> --confirm`

Never add `--confirm` until the founder has confirmed the corresponding gate in the current conversation.
