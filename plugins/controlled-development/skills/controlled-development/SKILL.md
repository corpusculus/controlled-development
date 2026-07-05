---
name: controlled-development
description: Guide a solo founder from a product idea through system definition, capability-by-capability implementation, deterministic verification, protection, and controlled reopening. Use when starting a SaaS or workflow system, defining architecture before agentic coding, implementing the next bounded capability, checking whether an agent change stayed in scope, approving a verified capability, or changing protected behavior.
---

# Controlled Development

Keep design readable and use deterministic tooling for enforcement. Never claim that tests prove the absence of defects.

## Route the request

- For a new project or unclear system, follow **Define the system**.
- For a named unimplemented capability, follow **Specify and build a capability**.
- For a completed change, follow **Verify and protect**.
- For an existing protected capability, follow **Reopen deliberately**.
- For status or review, inspect records and run validation without changing application code.

Read only the reference needed for the current phase:

- `references/interview.md` for system and capability questions.
- `references/lifecycle.md` for state transitions and deterministic commands.
- `references/standard-capabilities.md` when authentication, billing, storage, email, observability, or UI is in scope.
- `references/report-interpretation.md` before recommending approval.

## Initialize a repository

1. Confirm the target repository.
2. Build or use the packaged template in `assets/project-template/`.
3. Run `node scripts/bootstrap.mjs --target <repo>` from this skill directory.
4. Stop if any file conflicts; do not overwrite it.
5. Ask before installing the isolated dependencies in `.design-control/tool`.
6. Confirm Git is initialized before approving definitions.

## Define the system

1. Read `references/interview.md`.
2. Ask one question at a time, starting with the product outcome and actor.
3. Write the agreed narrative to `system/definition.md`.
4. Update `system/system.json`; keep unresolved items visible.
5. Run project validation.
6. Present a concise synthesis and request founder confirmation.
7. Only after explicit confirmation, run the system approval transition.

Do not begin capability implementation while system approval is missing or stale.

## Specify and build a capability

1. Select one business capability, not a technical function.
2. Create its folder from `capabilities/_template/`.
3. Interview for inputs, outputs, observable behavior, failures, dependencies, owned paths, and verification.
4. Map every behavioral requirement to at least one named check.
5. Run validation and request specification approval.
6. Begin one authorized change with a concrete reason.
7. Give the implementation agent only the active capability definition, dependencies, allowed paths, and completion checks.
8. Do not edit another protected capability or control-plane policy.

## Verify and protect

1. Run deterministic verification through the generated control tool.
2. Read `references/report-interpretation.md`.
3. If scope, traceability, or any check fails, return the capability for revision.
4. If verification passes, show the founder the result, impacted capabilities, and every control-plane change.
5. State the bounded-evidence limitation.
6. Require explicit founder confirmation before protection.

## Reopen deliberately

1. Read `references/lifecycle.md`.
2. Ask why reopening is necessary and whether the public contract changes.
3. Show dependent capabilities that require regression checks.
4. Require explicit founder confirmation.
5. Reopen, implement within the new authorization, verify, and request protection again.

## Guardrails

- Treat the CLI and CI result as authoritative for mechanical checks.
- Treat founder approval as a conversational gate; repository records are audit evidence, not cryptographic identity proof.
- Never alter a failing test merely to make a change pass unless the approved requirement changed.
- Never expand an authorization silently.
- Keep common SaaS concerns as provider-aware patterns, not universal implementations.
- Preserve capability locality while allowing declared framework-owned paths.
