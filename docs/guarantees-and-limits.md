# Guarantees and Limits

Controlled Development can deterministically validate declared artifacts, detect out-of-scope paths, select declared dependents, run declared checks, and expose control-plane changes.

It cannot prove that requirements are complete, that tests are semantically adequate, that unspecified behavior is correct, or that software contains no defects.

The v1 threat model assumes a cooperating coding agent. An actor with repository write access can alter implementation, tests, policy, and history. Approval records are audit evidence, not identity attestations.
