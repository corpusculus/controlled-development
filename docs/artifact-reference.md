# Artifact Reference

## Narrative artifacts

`system/definition.md` describes the product outcome, actors, boundary, workflows, data, constraints, assumptions, and deferred work.

Each `capabilities/<id>/definition.md` describes one capability's inputs, outputs, failures, contract, dependencies, and owned paths.

Narrative artifacts are reviewed by the founder. Their approved content is bound to machine records through a digest.

## Control records

- `system/system.json`: system lifecycle and approval
- `capabilities/<id>/capability.json`: capability lifecycle, ownership, dependencies, requirements, and checks
- `capabilities/<id>/traceability.json`: behavioral requirement-to-check mappings
- `.design-control/change-authorization.json`: the one active change and Git baseline
- `.design-control/reports/latest.json`: latest machine-readable evidence
- `capabilities/<id>/evidence/latest.json`: capability-local evidence

## Enforcement

`designctl validate` checks schemas, approval freshness, dependency integrity, traceability, and protected content.

`designctl verify` additionally checks the Git diff against authorization, analyzes configured TypeScript imports, runs impacted checks, and writes reports.

Control records are repository audit evidence. They do not cryptographically prove who approved a transition.
