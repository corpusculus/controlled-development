# Controlled Development Project

Read `system/definition.md` and the active capability definition before editing code.

## Required workflow

- Work on only the capability named in `.design-control/change-authorization.json`.
- Do not edit another protected capability.
- Do not edit schemas, ownership, CI, or policy during an ordinary capability change.
- Do not alter tests merely to make an implementation pass unless an approved requirement changed.
- Run Controlled Development validation and verification before claiming completion.
- Report every control-plane change.

## Completion

Work is complete only when scope, traceability, contracts, and all selected checks pass. A passing report is bounded evidence, not proof that the system has no defects.
