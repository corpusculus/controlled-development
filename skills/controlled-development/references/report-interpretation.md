# Verification Report Interpretation

Recommend protection only when:

- The diff stays within the active authorization.
- Ownership is unambiguous.
- Every impacted capability has complete declared traceability.
- Every selected check passes.
- Approval digests are current.
- Control-plane changes are expected and shown to the founder.

Do not describe a passing report as proof of correctness. Use this distinction:

- **Prevented:** a deterministic rule blocked the transition.
- **Detected:** the report found a mismatch or failure.
- **Evidence:** declared checks passed for the recorded inputs and environment.
- **Unknown:** unspecified behavior, inadequate tests, malicious tampering, and undiscovered defects.

Repository approval records show consistent workflow history. They do not authenticate human identity against an actor with repository write access.
