---
date: 2026-07-04
topic: controlled-ai-development-workflow
---

# Controlled AI Development Workflow Requirements

## Summary

Create a reusable Codex skill and repository template that guides a solo founder from system definition through capability-by-capability implementation. The workflow keeps the system understandable by tracing approved requirements to contracts and verification, while preventing unrelated changes to completed capabilities.

---

## Problem Frame

AI coding tools can produce or modify more code than one person can reasonably understand. Even when the result works, a growing number of files, dependencies, and implicit relationships makes it difficult to know whether a later change affected unrelated behavior.

The desired control does not come from reading every implementation diff. It comes from defining expected behavior clearly, limiting each change to one understandable capability, and producing evidence that the implementation still corresponds to the approved definition.

A complete design cannot predict every implementation discovery. The workflow must therefore support evolutionary design without allowing implementation work to silently redefine approved requirements or previously verified capabilities.

---

## Key Decisions

- **One gated workflow.** Interview, design, planning, implementation, verification, approval, and later change control form one workflow with explicit transitions.
- **Capability-based development.** Work is organized around cohesive capabilities such as user management, billing, storage, or a third-party integration.
- **Stable behavior, replaceable implementation.** Approved contracts and observable behavior remain stable. Internal implementation may change only through an explicit reopening process.
- **Behavioral traceability.** Correspondence between design and code is demonstrated by links from requirements to contracts and passing verification, rather than by reproducing code-level detail in architecture documents.
- **Evolutionary specification.** The system boundary and major capabilities are defined upfront. Each capability receives detailed specification immediately before implementation.
- **Language-independent core with a TypeScript default.** The design method remains portable, while TypeScript provides the default executable profile and examples.
- **Capability locality.** Everything needed to understand a capability should be discoverable together. The template does not require one function per file.

---

## Actors

- A1. **Solo founder:** defines the product, approves specifications, authorizes implementation, and decides whether a protected capability may be reopened.
- A2. **Design agent:** conducts the interview, identifies ambiguity, and maintains the readable system definition.
- A3. **Implementation agent:** implements only the approved capability and remains within its authorized change boundary.
- A4. **Verification system:** checks traceability, capability boundaries, contracts, and behavioral tests before approval.

---

## Key Flows

```mermaid
flowchart TB
  A[Guided system interview] --> B[Approve system definition]
  B --> C[Order capabilities]
  C --> D[Specify next capability]
  D --> E[Approve capability contract]
  E --> F[Implement within capability boundary]
  F --> G[Verify requirements and behavior]
  G --> H{Approval}
  H -->|approved| I[Protect capability]
  H -->|revision needed| D
  I --> J{More capabilities?}
  J -->|yes| D
  J -->|no| K[System release candidate]
  I --> L[Explicit reopening request]
  L --> D
```

- F1. **Define a new system**
  - **Trigger:** The founder starts a new project.
  - **Actors:** A1, A2
  - **Steps:** The design agent interviews the founder, resolves product and system boundaries, identifies capabilities and dependencies, and presents the complete definition for approval.
  - **Outcome:** An approved, readable system definition exists before implementation planning begins.

- F2. **Build and protect a capability**
  - **Trigger:** The next capability is ready for development.
  - **Actors:** A1, A2, A3, A4
  - **Steps:** The capability is specified, approved, implemented within its boundary, verified against its requirements, and presented for final approval.
  - **Outcome:** The capability becomes protected and subsequent work depends on its public contract without modifying its internals.

- F3. **Reopen a protected capability**
  - **Trigger:** A defect, security issue, provider change, performance need, or approved product change requires modification.
  - **Actors:** A1, A2, A3, A4
  - **Steps:** The reason and affected behavior are declared, the founder authorizes reopening, the change is implemented, and all affected verification is rerun.
  - **Outcome:** The capability is protected again with updated traceability and passing verification.

---

## Requirements

**System definition**

- R1. The workflow must begin with a guided interview rather than requiring the founder to complete blank architecture documents.
- R2. The interview must produce a concise system definition covering goals, boundaries, actors, major capabilities, workflows, data flows, external systems, constraints, and success criteria.
- R3. The system definition must remain readable without knowledge of a specific programming language.
- R4. The founder must approve the system definition before implementation planning begins.
- R5. The workflow must distinguish approved decisions from assumptions and unresolved questions.

**Capability planning**

- R6. The workflow must decompose the system into cohesive capabilities with limited responsibilities and explicit dependencies.
- R7. Each capability must have defined inputs, outputs, observable behavior, failure behavior, and external dependencies before implementation.
- R8. Capabilities must be ordered so each implementation step is independently understandable and verifiable.
- R9. Detailed capability design must happen immediately before implementation so discoveries can update future work without silently changing approved work.
- R10. Common concerns such as authentication, billing, storage, email, security, and observability must use established patterns and provider-selection guidance rather than speculative custom implementations.

**Implementation control**

- R11. An implementation agent must receive an explicit capability scope and may not modify unrelated capabilities.
- R12. The project organization must keep a capability's contract, behavior, implementation, and verification evidence locally discoverable.
- R13. Public capability surfaces must remain small and explicit, while private implementation details may remain grouped when that improves comprehension.
- R14. The workflow must favor minimal concepts, dependencies, public surface area, and change radius rather than treating line count as the primary measure of simplicity.
- R15. The TypeScript profile must be the default while preserving the ability to add other language profiles later.

**Verification and traceability**

- R16. Every behavioral requirement must map to one or more verification checks.
- R17. Every completed capability must produce a concise report showing scope compliance, requirement coverage, contract status, and verification results.
- R18. Verification must detect changes outside the authorized capability boundary.
- R19. A capability may be approved only when its required checks pass and no unexplained traceability gaps remain.
- R20. The verification report must communicate confidence without requiring the founder to inspect every code change.
- R21. The workflow must not claim that passing tests prove the absence of all defects.

**Protection and controlled change**

- R22. An approved capability must become protected from incidental edits during later capability work.
- R23. Reopening a protected capability must require an explicit reason and founder approval.
- R24. Reopening must identify potentially affected requirements, dependent capabilities, contracts, and workflows before implementation begins.
- R25. A reopened capability must pass its own verification and all identified dependent regression checks before it can be protected again.
- R26. Necessary maintenance, including security fixes and external provider migrations, must remain possible without changing the capability's public behavior unless a behavior change is separately approved.

**User interface**

- R27. The template must provide stable UI conventions and an application-shell pattern without pretending that feature-level interface details can be universal.
- R28. Feature-specific screens and interactions must be specified as part of the capability that owns their behavior.
- R29. UI changes must preserve approved backend and data contracts unless those contracts are explicitly reopened.

**Packaging and reuse**

- R30. The solution must include both a reusable Codex skill and a repository template.
- R31. The skill must drive the interview, artifact creation, gated capability lifecycle, and approval process.
- R32. The repository template must hold the resulting system definition, capability specifications, traceability evidence, and verification policy in version control.
- R33. The first version must remain useful before a concrete application has been selected.

---

## Acceptance Examples

- AE1. **Covers R1-R5.**
  - **Given:** A founder has only a product idea and no architecture documents.
  - **When:** The founder starts the workflow and answers the interview.
  - **Then:** The workflow produces a readable system definition, exposes assumptions and unresolved decisions, and requests approval before planning implementation.

- AE2. **Covers R6-R9, R16-R20.**
  - **Given:** Billing is the next approved capability.
  - **When:** The implementation agent completes billing.
  - **Then:** The report shows which billing requirements and contracts were implemented, which checks passed, and whether any unrelated capability changed.

- AE3. **Covers R11, R18, R22.**
  - **Given:** User management is protected and billing is under development.
  - **When:** Billing implementation changes a user-management implementation file without prior authorization.
  - **Then:** Verification fails and the billing capability cannot be approved.

- AE4. **Covers R23-R26.**
  - **Given:** A payment provider retires an API version used by the protected billing capability.
  - **When:** The founder approves a reopening that preserves the public billing contract.
  - **Then:** The provider integration may change, affected regression checks run, and billing becomes protected again only after verification succeeds.

- AE5. **Covers R12-R15.**
  - **Given:** A founder needs to understand a completed capability.
  - **When:** The founder navigates to that capability's material.
  - **Then:** Its purpose, public contract, implementation, dependencies, and verification evidence are discoverable without tracing unrelated project files.

- AE6. **Covers R27-R29.**
  - **Given:** A feature screen changes after its workflow is refined.
  - **When:** The UI is updated without changing approved data or backend behavior.
  - **Then:** Only the feature capability and its UI verification require modification.

---

## Success Criteria

- A solo founder can move from an idea to an approved system definition without first choosing implementation details.
- A planning agent can produce an implementation plan without inventing capabilities, product behavior, or approval rules.
- Each implementation cycle concerns one named capability and ends with a clear approve, revise, or reject decision.
- A later AI task cannot silently alter a protected capability and still pass the standard verification process.
- A founder can determine what the system does, where a capability lives, and why it is considered verified without reading the entire codebase.
- The workflow remains small enough to use for an MVP and can add stronger controls only as system risk grows.

---

## Scope Boundaries

**Included**

- Guided discovery and system definition
- Capability decomposition and sequencing
- Requirement-to-verification traceability
- Gated implementation and controlled reopening
- Language-independent design artifacts
- Default TypeScript verification profile
- Standard guidance for common SaaS concerns
- Stable UI conventions with capability-owned feature behavior

**Deferred for later**

- Additional executable profiles for languages other than TypeScript
- A catalog of reusable provider-specific capability packs
- Organization-scale roles, permissions, and multi-team governance

**Outside this product's identity**

- Formal verification of arbitrary application correctness
- Automatic generation of an entire production system from architecture documents
- A universal implementation of authentication, billing, storage, or UI
- Preventing all future modification of completed code

---

## Dependencies and Assumptions

- The founder remains the authority for approving definitions, capability completion, and reopening requests.
- Verification provides bounded evidence and cannot guarantee that unspecified behavior is correct.
- Useful protection requires automated enforcement in the project workflow; written instructions alone are insufficient.
- External providers, dependencies, regulations, and security requirements may force maintenance of protected capabilities.
- The quality of traceability depends on requirements being behavioral, specific, and testable.

---

## Outstanding Questions

**Deferred to planning**

- What is the smallest enforceable artifact format for system definitions, capability specifications, and traceability records?
- Which controls belong in the reusable core and which belong only in the TypeScript profile?
- How should capability boundaries and authorized change sets be verified across different repository structures?
- What concise report format gives a solo founder sufficient evidence without creating review overload?
- Which standard SaaS capability patterns should be included in the initial template?
