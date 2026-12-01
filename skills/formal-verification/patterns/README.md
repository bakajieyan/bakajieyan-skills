# Verified pattern library

Stack-agnostic starting models. Reuse means copy into the run's `verification/`
directory, then check every assumption against the current system before trusting
the result. A pattern whose assumption does not hold is a new model, not a reuse.

| Pattern | Method | Use when |
| ------- | ------ | -------- |
| [idempotency](idempotency/README.md) | TLA+ | Duplicate requests, webhooks, queue redelivery |
| [lease](lease/README.md) | TLA+ | Task ownership, worker leases, distributed locks |
| [retry](retry/README.md) | TLA+ | Retries against dependencies with ambiguous failures |
| [expand-contract](expand-contract/README.md) | TLA+ | Schema changes under rolling deploys |
| [payment](payment/README.md) | TLA+ | Money or external state machines with timeouts and reconciliation |
| [deploy-rollback](deploy-rollback/README.md) | TLA+ | Release pipelines with approval, health checks and rollback |
| [tenant-isolation](tenant-isolation/README.md) | Alloy | Ownership, sharing and cross-tenant access rules |

Each pattern README lists models, invariants, assumptions, a seeded mutant that must
be detected, known limits and the last recorded check. Adding a pattern needs all six
plus a passing check and a detected mutant; record the tool version and state count.
