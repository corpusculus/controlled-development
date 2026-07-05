# Architecture Artifacts

## System

- `system/definition.md`: readable goals, boundaries, workflows, data, constraints, assumptions, and deferred work.
- `system/system.json`: machine-readable lifecycle and approval digest.

## Capability

- `capabilities/<id>/definition.md`: readable behavior, contract, failures, and dependencies.
- `capabilities/<id>/capability.json`: lifecycle, ownership, requirements, dependencies, and checks.
- `capabilities/<id>/traceability.json`: requirement-to-check declarations.
- `capabilities/<id>/evidence/latest.json`: latest machine-readable verification evidence.

## Control plane

- `.design-control/change-authorization.json`: the single active change.
- `.design-control/schemas/`: versioned artifact contracts.
- `.design-control/profiles/`: optional language-specific checks.
- `.design-control/reports/`: latest cross-capability report.

Control-plane changes are always disclosed. Repository records provide audit evidence, not cryptographic proof of human identity.
