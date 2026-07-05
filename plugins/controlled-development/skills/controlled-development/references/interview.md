# Interview Guide

Ask one question per turn. Confirm each section before approving it.

## System definition

1. What outcome will the product create, and for whom?
2. What does that actor do today instead?
3. What starts the primary workflow, and what observable result ends it?
4. What information enters the system, and where does it come from?
5. What external services, people, or data stores participate?
6. What can fail, and what must the user observe when it does?
7. Which business capabilities own the work?
8. Which constraints matter for security, privacy, cost, performance, or regulation?
9. What is deliberately deferred?
10. What evidence would make the system definition ready for implementation planning?

Capture assumptions and unresolved questions rather than inventing answers.

## Capability definition

For one capability, establish:

- Purpose and owner-visible outcome
- Inputs and their validation
- Outputs and observable side effects
- Preconditions and invariants
- Expected failures, retries, timeouts, and idempotency
- Public contract and compatibility promise
- Dependencies on other capabilities or external providers
- Owned code, UI, migrations, configuration, and documentation paths
- Behavioral, quality, and constraint requirements
- Named checks that provide evidence for each behavioral requirement

Challenge capabilities that own unrelated workflows or expose a large public surface.
