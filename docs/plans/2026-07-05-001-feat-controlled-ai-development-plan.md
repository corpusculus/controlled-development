---
title: "feat: Build a controlled AI development workflow"
type: feat
date: 2026-07-05
origin: docs/brainstorms/2026-07-04-controlled-ai-development-workflow-requirements.md
deepened: 2026-07-05
---

# feat: Build a controlled AI development workflow

## Summary

Build an installable Codex plugin that interviews a solo founder, installs a language-independent repository template, and guides one capability at a time through specification, implementation, verification, protection, and controlled reopening. Deterministic TypeScript tooling and CI enforce declared boundaries and produce concise traceability reports.

---

## Problem Frame

AI coding agents can create a codebase faster than one person can understand its relationships. Instructions to “avoid breaking working code” are insufficient because they are advisory, and test success alone does not prove that a change stayed within its intended scope.

The implementation needs two complementary controls. Human-readable artifacts must explain what the system and each capability are supposed to do. Deterministic tooling must validate those artifacts, compare the authorized scope with the actual change, run declared checks, and report evidence without claiming absolute correctness.

This repository is greenfield. The plan therefore establishes the reusable workflow, its distribution package, and a synthetic fixture used to prove the lifecycle; it does not build a production SaaS application.

---

## Requirements

**Guided system definition**

- R1. Provide a Codex skill that interviews the founder and produces an approvable system definition covering the intent in origin R1-R5.
- R2. Keep the canonical system and capability definitions readable and language-independent.
- R3. Separate approved decisions, assumptions, and deferred questions in generated artifacts.
- R4. Prevent capability planning until the system definition has an approved baseline.

**Capability lifecycle**

- R5. Represent cohesive capabilities with contracts, owned paths, dependencies, requirements, failure behavior, and declared verification.
- R6. Support the lifecycle from draft specification through protected capability, including explicit reopening.
- R7. Allow only one ordinary capability change at a time while supporting declared shared-foundation changes as an exceptional scope.
- R8. Keep each capability's definition, contract, traceability, verification configuration, and latest evidence locally discoverable.

**Deterministic control**

- R9. Validate system, capability, change-authorization, and traceability records against versioned schemas.
- R10. Compare changed files with the active authorization and fail unexplained out-of-scope changes.
- R11. Identify dependent capabilities affected by a reopened capability or shared-foundation change.
- R12. Run the checks declared for the active capability and every affected dependent capability.
- R13. Produce a concise machine-readable and human-readable report covering scope, traceability, contracts, and check results.
- R14. State clearly that declared traceability and passing checks provide bounded evidence rather than proof of defect-free behavior.

**TypeScript and CI defaults**

- R15. Include a default TypeScript profile without making the core artifact model TypeScript-specific.
- R16. Check declared TypeScript capability dependencies against imports where the profile can resolve them reliably.
- R17. Include GitHub Actions as the default CI example while keeping the control CLI usable with other CI providers.
- R18. Use the standard Node.js test runner for the control tool to limit runtime dependencies.

**Packaging and usability**

- R19. Package the workflow as an installable Codex plugin containing the skill, references, bootstrap script, and repository template.
- R20. Generate concise repository-level agent instructions that point to detailed workflow documents rather than duplicating them.
- R21. Provide standard pattern cards for common SaaS concerns without shipping production authentication, billing, storage, email, or UI implementations.
- R22. Verify the entire lifecycle against a small synthetic SaaS fixture.
- R23. Document installation, first-project use, normal capability work, reopening, CI integration, and known guarantees and limits.
- R24. Surface every change to approval, authorization, schema, and verification policy records as a control-plane change in the final report.

---

## Key Technical Decisions

- **Installable plugin as the distribution boundary:** A plugin is the supported Codex distribution unit for reusable skills and bundled assets. The workflow remains one focused skill in v1, while the plugin provides installation and future extension points.
- **Skill for judgment, CLI for enforcement:** The skill conducts interviews and approval conversations. A deterministic CLI validates artifacts, calculates scope and impact, executes declared checks, and creates reports.
- **Markdown narrative plus JSON control records:** Markdown carries goals, behavior, rationale, workflows, and failure semantics. Adjacent JSON records carry lifecycle state, ownership, dependencies, verification commands, trace links, and approval digests.
- **JSON Schema for portable validation:** Versioned JSON Schemas define control-record structure without binding project artifacts to TypeScript.
- **Git as the change evidence source:** The active authorization names the capability and baseline. Scope checks use the Git diff from that baseline rather than relying on the agent's description of its edits.
- **Protection as a verified policy state:** Protected capabilities are not made physically immutable. Unauthorized edits fail local validation and CI; authorized reopening updates the baseline only after dependent verification passes.
- **Approval records as audit evidence, not human authentication:** Content digests and legal transitions expose stale or inconsistent approval state, but they cannot prove who edited a repository file. The skill supplies the human confirmation gate, and reports always disclose control-plane changes.
- **Reserved control-plane ownership:** Ordinary capability authorizations permit only the expected lifecycle record updates. Schema, policy, ownership, and CI changes require a declared shared-foundation authorization and dependent verification.
- **Explicit dependency graph:** Capability records declare dependencies. The impact engine walks reverse dependencies to select regression checks and flags graph cycles or undeclared TypeScript imports.
- **Declared traceability, not inferred semantics:** Requirements map to named checks in a trace record. The tool verifies the mapping and execution result but does not claim that a test genuinely proves a requirement.
- **Isolated control-tool package:** The TypeScript control tool lives under the template's control directory with its own package metadata, avoiding conflicts with the generated application's framework and package manager.
- **Minimal runtime dependencies:** The CLI uses the Node.js standard library, the TypeScript compiler, and a JSON Schema validator. Tests use the standard Node.js test runner.
- **CI as the authoritative gate:** Local checks give fast feedback, but the default GitHub workflow reruns validation from a clean checkout. Git hooks and Codex lifecycle hooks remain optional accelerators, not trust anchors.
- **Capability locality with framework escape hatches:** Capability-owned code should be colocated when practical. Ownership globs allow framework-mandated routes, migrations, configuration, and UI files to remain in conventional locations.

---

## High-Level Technical Design

### Component topology

```mermaid
flowchart TB
  Founder[Founder] --> Skill[Codex workflow skill]
  Skill --> Bootstrap[Bootstrap script]
  Bootstrap --> Repo[Generated project controls]
  Skill --> Definitions[Readable system and capability definitions]
  Definitions --> Records[Machine-readable control records]
  Records --> CLI[Design control CLI]
  Git[Git diff and baseline] --> CLI
  CLI --> Checks[Declared project checks]
  CLI --> Report[Verification report]
  CLI --> CI[CI gate]
  Report --> Founder
```

The skill owns questions and approval prompts. The generated control records are the source of truth for deterministic checks. The CLI does not edit application code.

### Capability lifecycle

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> SpecApproved: founder approves definition
  SpecApproved --> Implementing: change authorization begins
  Implementing --> Candidate: implementation checks complete
  Candidate --> Protected: founder approves evidence
  Candidate --> Implementing: verification fails
  Protected --> Reopened: founder authorizes reason and scope
  Reopened --> Candidate: change and dependent checks complete
  Protected --> [*]
```

Each transition records who or what initiated it, the relevant Git baseline, and digests of the approved artifacts. Direct state edits that do not satisfy transition rules fail validation.

### Change and verification sequence

```mermaid
sequenceDiagram
  actor Founder
  participant Skill as Codex skill
  participant CLI as Control CLI
  participant Git
  participant Checks as Project checks

  Founder->>Skill: Approve one capability for work
  Skill->>CLI: Begin authorized change
  CLI->>Git: Record baseline and expected scope
  Skill->>Git: Implement capability
  Skill->>CLI: Verify candidate
  CLI->>Git: Read changed paths
  CLI->>CLI: Validate ownership, dependencies, and traceability
  CLI->>Checks: Run active and impacted checks
  Checks-->>CLI: Structured results
  CLI-->>Founder: Concise evidence report
  Founder->>CLI: Protect or return for revision
```

---

## Output Structure

```text
.
├── .codex-plugin/
│   └── plugin.json
├── AGENTS.md
├── README.md
├── package.json
├── tsconfig.json
├── skills/
│   └── controlled-development/
│       ├── SKILL.md
│       ├── references/
│       │   ├── interview.md
│       │   ├── lifecycle.md
│       │   ├── standard-capabilities.md
│       │   └── report-interpretation.md
│       ├── scripts/
│       │   └── bootstrap.mjs
│       └── assets/
│           └── project-template/
├── src/
│   ├── cli/
│   ├── artifacts/
│   ├── lifecycle/
│   ├── scope/
│   ├── verification/
│   └── reporting/
├── schemas/
├── test/
│   ├── unit/
│   ├── integration/
│   └── fixtures/
└── docs/
    ├── brainstorms/
    └── plans/
```

The plugin assets contain the generated-project template. Root `src/`, `schemas/`, and `test/` develop and verify the control tool; the build packages the required runtime artifacts into the template asset.

---

## Implementation Units

### U1. Establish plugin packaging and deterministic bootstrap

- **Goal:** Create the installable plugin shell and a repeatable bootstrap that installs the project controls without overwriting existing application files.
- **Requirements:** R19, R20, R23
- **Dependencies:** None
- **Files:**
  - `.codex-plugin/plugin.json`
  - `AGENTS.md`
  - `skills/controlled-development/SKILL.md`
  - `skills/controlled-development/scripts/bootstrap.mjs`
  - `skills/controlled-development/assets/project-template/README.md`
  - `scripts/package-plugin.mjs`
  - `test/integration/bootstrap.test.ts`
  - `test/integration/package-plugin.test.ts`
  - `package.json`
  - `tsconfig.json`
- **Approach:** Start with a single-skill plugin. The bootstrap performs a preflight, reports conflicts, supports an empty target and an existing repository, and never silently replaces project files. Packaging compiles the control tool and copies schemas into the template asset so generated runtime files have one source.
- **Execution note:** Implement the conflict and idempotency cases test-first because bootstrap mistakes can damage a target project.
- **Patterns to follow:** Codex plugin manifest and Agent Skills progressive-disclosure conventions from the official Codex manual.
- **Test scenarios:**
  1. Bootstrapping an empty temporary repository installs every required control artifact.
  2. Bootstrapping the same repository twice makes no duplicate files and reports that it is already initialized.
  3. A conflicting existing file stops installation before any partial write.
  4. A target path outside the selected repository is rejected.
  5. The packaged plugin exposes the skill and all referenced assets after a clean build.
  6. Packaged schemas and control-tool output match their root sources and contain no stale build artifacts.
- **Verification:** A locally installed plugin can initialize a temporary repository, and the resulting files match the packaged template manifest.

### U2. Define the language-independent artifact model and schemas

- **Goal:** Establish canonical system, capability, authorization, lifecycle, traceability, and report records with readable companion templates.
- **Requirements:** R2-R9, R14, R21
- **Dependencies:** U1
- **Files:**
  - `schemas/system.schema.json`
  - `schemas/capability.schema.json`
  - `schemas/change-authorization.schema.json`
  - `schemas/traceability.schema.json`
  - `schemas/verification-report.schema.json`
  - `skills/controlled-development/assets/project-template/system/definition.md`
  - `skills/controlled-development/assets/project-template/system/system.json`
  - `skills/controlled-development/assets/project-template/capabilities/_template/definition.md`
  - `skills/controlled-development/assets/project-template/capabilities/_template/capability.json`
  - `skills/controlled-development/assets/project-template/capabilities/_template/traceability.json`
  - `skills/controlled-development/assets/project-template/.design-control/change-authorization.json`
  - `skills/controlled-development/references/standard-capabilities.md`
  - `test/unit/schema-validation.test.ts`
- **Approach:** Keep prose and control data adjacent but give each one responsibility. Add schema versions and stable identifiers from the start. Standard-capability cards define questions, risks, and expected contracts rather than provider code.
- **Patterns to follow:** JSON Schema modular references and stable schema identifiers.
- **Test scenarios:**
  1. A complete system record and capability record validate.
  2. Missing ownership, dependencies, lifecycle state, or verification declarations fail with actionable paths.
  3. Unknown lifecycle states and malformed requirement identifiers fail.
  4. Duplicate requirement or capability identifiers fail during repository-level validation.
  5. A version mismatch produces a migration-oriented error rather than being ignored.
  6. Every standard-capability card remains advisory and contains no production credentials or provider implementation.
- **Verification:** Every example and empty template validates against its declared schema, while each malformed fixture fails for the intended reason.

### U3. Implement lifecycle and approval-digest controls

- **Goal:** Implement legal state transitions and bind approvals to the exact definitions and Git baselines that were reviewed.
- **Requirements:** R4-R8, R23-R26 from the origin, F1-F3
- **Dependencies:** U2
- **Files:**
  - `src/lifecycle/state-machine.ts`
  - `src/lifecycle/approval-digest.ts`
  - `src/cli/commands/approve-system.ts`
  - `src/cli/commands/approve-capability.ts`
  - `src/cli/commands/begin-change.ts`
  - `src/cli/commands/protect-capability.ts`
  - `src/cli/commands/reopen-capability.ts`
  - `test/unit/state-machine.test.ts`
  - `test/integration/lifecycle.test.ts`
- **Approach:** Treat lifecycle commands as the only supported transition mechanism. Approval records include content digests and Git baselines so later edits invalidate stale approval rather than appearing approved.
- **Execution note:** Implement transition rules and digest invalidation test-first.
- **Patterns to follow:** Pure transition functions with filesystem and Git access isolated in command adapters.
- **Test scenarios:**
  1. A draft system can become approved only when its required definition and record validate.
  2. A draft capability cannot begin implementation before its specification is approved.
  3. Editing an approved definition invalidates its approval digest.
  4. A protected capability cannot begin ordinary work without an approved reopening reason.
  5. A failed candidate returns to implementation without advancing its protected baseline.
  6. A successful reopened capability records a new baseline and retains the reopening history.
  7. Directly editing lifecycle state to skip a transition is detected.
  8. Editing an approval record through an otherwise legal transition is disclosed as a control-plane change and never presented as authenticated human identity.
- **Verification:** The full lifecycle runs against a temporary Git repository, and every prohibited transition fails without partially updating control records.

### U4. Implement ownership, scope, and dependency impact analysis

- **Goal:** Determine whether an actual diff matches its authorization and which protected capabilities require regression checks.
- **Requirements:** R7, R10-R12, R16, R24
- **Dependencies:** U2, U3
- **Files:**
  - `src/scope/path-ownership.ts`
  - `src/scope/change-scope.ts`
  - `src/scope/dependency-graph.ts`
  - `src/scope/typescript-imports.ts`
  - `src/cli/commands/check-scope.ts`
  - `test/unit/path-ownership.test.ts`
  - `test/unit/dependency-graph.test.ts`
  - `test/integration/scope-check.test.ts`
- **Approach:** Resolve each changed path to exactly one capability, a declared shared foundation, or an ignored generated area. Reject ambiguous ownership. Walk reverse dependencies from reopened or shared capabilities. Enable TypeScript import analysis only for configured roots and report unresolved dynamic imports as limitations.
- **Patterns to follow:** Deterministic graph traversal and TypeScript compiler API module resolution; TypeScript project references are guidance for projects that can adopt stronger physical separation.
- **Test scenarios:**
  1. A diff containing only paths owned by the active capability passes.
  2. A diff touching another protected capability fails and names the unauthorized owner.
  3. Overlapping ownership globs fail as ambiguous.
  4. A declared shared-foundation change selects all transitive dependents.
  5. A dependency cycle fails validation with the cycle path.
  6. An undeclared static import from one capability to another fails under the TypeScript profile.
  7. Framework-owned route and migration files pass when explicitly assigned through ownership globs.
  8. Renames and deletions are evaluated using both old and new paths.
  9. An ordinary capability change that edits schema, ownership, CI, or policy files fails as an unauthorized control-plane change.
- **Verification:** Repository fixtures produce stable authorized-path and impacted-capability sets across additions, edits, renames, and deletions.

### U5. Implement traceability, verification execution, and reports

- **Goal:** Validate declared requirement coverage, execute the correct checks, and produce evidence suitable for founder approval and CI.
- **Requirements:** R9, R12-R14, R16-R20 from the origin, R24
- **Dependencies:** U2, U4
- **Files:**
  - `src/verification/traceability.ts`
  - `src/verification/check-runner.ts`
  - `src/verification/result-model.ts`
  - `src/reporting/human-report.ts`
  - `src/reporting/json-report.ts`
  - `src/cli/commands/verify.ts`
  - `src/cli/commands/report.ts`
  - `test/unit/traceability.test.ts`
  - `test/unit/reporting.test.ts`
  - `test/integration/verification.test.ts`
- **Approach:** Require every behavioral requirement to map to at least one named check. Execute commands without a shell where practical, capture exit status and bounded output, distinguish failed checks from missing evidence, and validate the JSON report against its schema.
- **Execution note:** Build from report fixtures first so failure semantics remain stable while the runner evolves.
- **Patterns to follow:** Node child-process APIs with explicit arguments, timeouts, output limits, and no secret-value echoing.
- **Test scenarios:**
  1. Complete traceability with passing checks produces an approvable report.
  2. An unmapped behavioral requirement blocks approval.
  3. A mapped check that does not exist blocks approval.
  4. A timeout, non-zero exit, or terminated process is reported distinctly.
  5. A reopened capability runs its checks plus all impacted dependent checks.
  6. Sensitive environment values are absent from captured reports.
  7. Human and JSON reports agree on scope, coverage, and final disposition.
  8. The report includes the bounded-evidence disclaimer in success and failure cases.
  9. Every changed approval, authorization, schema, ownership, or verification-policy record appears in a dedicated control-plane section.
- **Verification:** Golden report fixtures remain stable, the JSON report validates, and a failing dependent check prevents protection.

### U6. Complete the guided Codex workflow

- **Goal:** Implement the interview and gated orchestration that creates artifacts, requests approvals, invokes deterministic commands, and limits implementation work to the active capability.
- **Requirements:** R1, R3-R8, R19-R21, R27-R32 from the origin, A1-A4, F1-F3
- **Dependencies:** U1-U5
- **Files:**
  - `skills/controlled-development/SKILL.md`
  - `skills/controlled-development/references/interview.md`
  - `skills/controlled-development/references/lifecycle.md`
  - `skills/controlled-development/references/report-interpretation.md`
  - `skills/controlled-development/assets/project-template/AGENTS.md`
  - `skills/controlled-development/assets/project-template/docs/architecture/README.md`
  - `skills/controlled-development/assets/project-template/docs/ui-conventions.md`
  - `test/integration/skill-contract.test.ts`
- **Approach:** Use progressive disclosure: keep `SKILL.md` focused on routing and gates, with detailed interview, lifecycle, and report guidance in references. Require explicit founder confirmation at system approval, capability approval, protection, and reopening. Generate a bounded implementation brief for the active capability.
- **Patterns to follow:** Official Codex guidance for focused skills, concise `AGENTS.md`, explicit goal/context/constraints/done criteria, and planning before complex work.
- **Test scenarios:**
  1. A new-project interview produces every required system artifact before requesting approval.
  2. The workflow refuses capability implementation when system or capability approval is stale.
  3. The implementation brief contains only the active capability, allowed shared paths, dependencies, and completion checks.
  4. A failed verification returns the capability for revision without offering protection.
  5. A successful report still requires founder approval before protection.
  6. Reopening asks for reason, expected contract impact, and affected dependents.
  7. Skill references and generated instructions resolve after plugin packaging.
- **Verification:** Scripted skill-contract fixtures cover the complete happy path and every gate; manual Codex testing confirms the questions and reports remain concise.

### U7. Add the default TypeScript profile and GitHub CI gate

- **Goal:** Provide practical defaults for TypeScript SaaS repositories while keeping the core CLI and artifact model portable.
- **Requirements:** R15-R18, R27-R29 from the origin
- **Dependencies:** U4-U6
- **Files:**
  - `skills/controlled-development/assets/project-template/.design-control/profiles/typescript.json`
  - `skills/controlled-development/assets/project-template/.design-control/tool/package.json`
  - `skills/controlled-development/assets/project-template/.design-control/tool/tsconfig.json`
  - `skills/controlled-development/assets/project-template/.github/workflows/design-control.yml`
  - `skills/controlled-development/assets/project-template/docs/ui-conventions.md`
  - `test/integration/typescript-profile.test.ts`
  - `test/integration/github-workflow.test.ts`
- **Approach:** Install the TypeScript profile by default during the interview, with an explicit opt-out for non-TypeScript projects. CI performs clean artifact validation, scope analysis, traceability checks, and selected verification. UI conventions define a stable shell and capability-owned feature behavior without prescribing a universal component design.
- **Patterns to follow:** TypeScript logical boundaries and project-reference concepts where compatible; GitHub Actions pull-request diff semantics.
- **Test scenarios:**
  1. The default profile recognizes a capability-local TypeScript project and its tests.
  2. A non-TypeScript project can disable import analysis while retaining all language-independent controls.
  3. CI passes a valid authorized capability change from a clean checkout.
  4. CI fails an out-of-scope protected-capability edit even if application tests pass.
  5. CI fails stale approval digests and missing verification evidence.
  6. CI selects the correct base for pull-request and direct-push validation.
  7. UI files owned by a capability participate in the same scope and verification rules as backend files.
- **Verification:** The generated GitHub workflow is syntax-valid and passes and fails against representative fixture branches for the intended reasons.

### U8. Prove the workflow with a synthetic SaaS fixture and release documentation

- **Goal:** Demonstrate the complete lifecycle and make the plugin usable without requiring a real product.
- **Requirements:** R22, R23, R33 from the origin
- **Dependencies:** U1-U7
- **Files:**
  - `test/fixtures/sample-saas/`
  - `test/e2e/full-lifecycle.test.ts`
  - `README.md`
  - `docs/guarantees-and-limits.md`
  - `docs/artifact-reference.md`
  - `docs/ci-integration.md`
  - `docs/plugin-development.md`
- **Approach:** Use a deliberately small fixture with user management, billing, and a shared data contract. Exercise initial approval, isolated billing work, an unauthorized user-management edit, a provider-driven billing reopening, and dependent regression selection.
- **Execution note:** Treat the fixture as a test asset, not a reference application architecture.
- **Patterns to follow:** Example-driven documentation with the same commands and reports exercised by end-to-end tests.
- **Test scenarios:**
  1. Covers origin AE1: an interview-derived fixture reaches approved system definition.
  2. Covers origin AE2: billing verification reports scope, requirements, contracts, and checks.
  3. Covers origin AE3: a billing change that edits protected user management fails.
  4. Covers origin AE4: an authorized provider migration reopens and reprotects billing after dependent checks.
  5. Covers origin AE5: all material needed to understand billing is discoverable from its capability area.
  6. Covers origin AE6: a capability-owned UI edit leaves approved backend contracts unchanged.
  7. Installation and first-use documentation succeeds from a clean temporary directory.
  8. Packaged output contains no fixture state, secrets, temporary reports, or development-only paths.
- **Verification:** A clean-package smoke test installs the plugin, initializes the fixture, runs the full lifecycle, and reproduces every documented report outcome.

---

## Phased Delivery

1. **Artifact foundation:** U1-U3 establish packaging, definitions, and lifecycle integrity.
2. **Enforcement core:** U4-U5 add scope, impact, traceability, verification, and reporting.
3. **Guided experience:** U6 connects the deterministic core to the founder-facing Codex workflow.
4. **Defaults and proof:** U7-U8 add TypeScript/GitHub defaults, end-to-end evidence, and release documentation.

Each phase should leave the tool internally usable. Protection claims must not appear in documentation until the enforcement core and end-to-end fixture pass.

---

## System-Wide Impact

- **Generated repositories:** The template introduces versioned design-control artifacts, a local control-tool package, concise agent guidance, and an optional default CI workflow.
- **Application architecture:** Capability ownership and dependency declarations become reviewable constraints, but the workflow does not force a specific web framework or database.
- **Developer workflow:** Ordinary work begins with one active capability authorization. Cross-capability and shared-foundation changes require broader impact selection.
- **Security:** Verification commands execute repository code in CI and must inherit normal repository trust rules. Reports must exclude secrets and bound captured process output.
- **Maintenance:** Schema and plugin versions require an explicit compatibility and migration policy before the first public release.
- **Trust boundary:** The system is designed to catch accidental or unauthorized-in-workflow changes by a cooperating coding agent. It does not resist a malicious actor with repository write access who can alter code, tests, policy, and history.

---

## Risks and Mitigations

- **False confidence from passing checks:** Keep the bounded-evidence disclaimer visible and distinguish declared coverage from semantic proof.
- **Approval records mistaken for authenticated consent:** Label approvals as repository audit evidence, disclose every control-plane edit, and document that v1 does not cryptographically attest human identity.
- **Artifact drift:** Bind approvals to content digests, validate all records together, and fail stale approvals.
- **Ownership configuration becoming burdensome:** Generate narrow defaults, allow conventional framework escape hatches, and report ambiguous or unowned paths with remediation.
- **Capability boundaries that are too coarse:** The interview must challenge capabilities with large public surfaces or many unrelated owned paths before approval.
- **Capability boundaries that are too fine:** Prefer business capabilities over functions and avoid generating a control record for every implementation detail.
- **CI provider coupling:** Keep all decisions and output in the CLI; make GitHub Actions a thin adapter.
- **Arbitrary command execution:** Treat verification configuration as trusted repository code, avoid shell interpolation, and document the trust boundary.
- **Plugin/runtime packaging mismatch:** Test from the packaged plugin rather than only from source and verify every skill reference after build.
- **Schema evolution:** Version schemas and reject unsupported versions until a migration path exists.
- **Framework import analysis gaps:** Report unresolved or dynamic imports as limitations and never treat TypeScript analysis as the sole dependency signal.

---

## Scope Boundaries

### Included

- Guided system and capability interviews
- Versioned readable definitions and machine-readable control records
- Capability lifecycle, approval digests, scope authorization, and reopening
- Dependency impact, traceability, verification execution, and reports
- Installable Codex plugin and repository template
- Default TypeScript profile and GitHub Actions adapter
- Synthetic end-to-end SaaS fixture
- Standard design guidance for common SaaS capabilities and UI conventions

### Deferred for later

- Executable profiles for languages other than TypeScript
- Provider-specific capability packs
- Additional CI-provider adapters
- Organization-scale roles and multi-team approval policy
- Optional Codex hooks or local Git hooks for earlier feedback
- A graphical dashboard for capability status and traceability

### Outside this product's identity

- Formal proof of application correctness
- Automatic generation of a production application from design artifacts
- Universal production implementations of authentication, billing, storage, email, or UI
- Physical immutability of protected source files
- Adversarial tamper resistance against an actor with repository write access
- Replacement for application-specific tests, security review, or human product judgment

---

## Acceptance Examples

- AE1. **Initial system approval**
  - **Given:** A repository has been initialized but contains no approved system definition.
  - **When:** The founder completes the guided interview and approves the resulting definition.
  - **Then:** The system record stores a matching digest and capability planning becomes available.

- AE2. **Isolated protected capability**
  - **Given:** User management is protected and billing is the active capability.
  - **When:** The diff includes a user-management implementation file.
  - **Then:** Local verification and CI fail before billing can be protected.

- AE3. **Controlled maintenance**
  - **Given:** Billing is protected and its payment provider requires an API migration.
  - **When:** The founder authorizes reopening with no public-contract change.
  - **Then:** Billing and its dependents are verified before a new protected baseline is recorded.

- AE4. **Honest successful report**
  - **Given:** All declared scope, traceability, contract, and test checks pass.
  - **When:** The report is generated.
  - **Then:** It recommends approval while stating that unspecified behavior and unknown defects remain possible.

---

## Documentation and Operational Notes

- The main README should lead with the founder workflow rather than plugin internals.
- Generated `AGENTS.md` should state the active-capability rule, required verification command, and protected-capability policy in concise language.
- The artifact reference should explain which information is narrative, which is machine-enforced, and how digests connect them.
- The guarantees document should distinguish prevention, detection, evidence, and non-guarantees.
- The guarantees document should define the cooperative-agent threat model and explain why repository approval records are not identity attestations.
- CI documentation should explain trusted-code execution and base-selection behavior for pull requests and pushes.
- Release validation must test the packaged plugin and generated template from a clean directory.

---

## Sources and Research

- Origin requirements: `docs/brainstorms/2026-07-04-controlled-ai-development-workflow-requirements.md`
- [OpenAI Codex best practices](https://developers.openai.com/codex/learn/best-practices): plan complex work, keep `AGENTS.md` concise, and define goal, context, constraints, and completion conditions.
- [OpenAI Agent Skills](https://developers.openai.com/codex/skills): focused skills use progressive disclosure and may include references, scripts, and assets.
- [OpenAI plugin construction](https://developers.openai.com/codex/plugins/build): plugins are the installable distribution unit for reusable skills and bundled lifecycle assets.
- [OpenAI Codex hooks](https://developers.openai.com/codex/hooks): hooks can add lifecycle checks but require trust and do not replace repository CI enforcement.
- [JSON Schema structuring](https://json-schema.org/understanding-json-schema/structuring): modular schemas support reusable, identifiable control-record definitions.
- [TypeScript project references](https://www.typescriptlang.org/docs/handbook/project-references): TypeScript can enforce logical separation through explicit project relationships when a target project can adopt them.
- [Node.js test runner](https://nodejs.org/api/test.html): the standard runtime provides isolated test-file execution without a separate test framework.
- [GitHub Actions workflow triggers](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow): pull requests and pushes use different diff bases, which the scope gate must account for.
