# Synthetic SaaS Fixture

The end-to-end tests construct a small SaaS system with:

- `users`: a protected user-management capability
- `billing`: a capability that declares `users` as a dependency
- capability-local TypeScript ownership
- behavioral requirements mapped to executable checks

The fixture covers initial system approval, capability approval, isolated billing implementation, verification, protection, an unauthorized user-management edit, and protected-baseline detection. It is a test asset, not a production application architecture.
