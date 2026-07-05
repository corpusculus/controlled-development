# Standard SaaS Capability Patterns

Use these as interview and provider-selection prompts. Do not generate production implementations from this file.

## Authentication and users

- Prefer a maintained identity provider unless identity is the product.
- Separate authentication, authorization, profile data, and tenancy.
- Define session expiry, account recovery, deletion, audit, and privileged actions.

## Billing

- Prefer a payment provider and hosted payment surfaces.
- Treat webhooks as duplicated, delayed, and out of order.
- Define idempotency, entitlement authority, refunds, failed payment behavior, and reconciliation.

## Data storage

- Name the source of truth, ownership, retention, backup, restore, and migration policy.
- Define tenancy and authorization at every data boundary.

## External APIs

- Define timeouts, retries, backoff, rate limits, idempotency, degraded behavior, and contract versioning.
- Keep provider adapters outside deterministic business rules.

## Email and notifications

- Define consent, deliverability, retry, duplicate suppression, templates, and audit.

## Observability

- Define logs, metrics, traces, correlation identifiers, alert thresholds, and sensitive-data rules.

## UI

- Keep a stable application shell and accessibility conventions.
- Let each business capability own its feature screens and interaction behavior.
- Do not change approved backend or data contracts through an incidental UI edit.
