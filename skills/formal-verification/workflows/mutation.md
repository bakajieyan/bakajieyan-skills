# Specification mutation

A model that passes after a deliberate defect is too weak to trust. Mutate a scratch
copy of the spec, re-run the same checker and config, and confirm each mutant fails.

## Mutants to try

| Mutant | Typical expected failure |
| ------ | ------------------------ |
| Remove a guard from a transition | Safety invariant on the guarded state |
| Remove or weaken an invariant clause | Another invariant or none (shows overlap or a gap) |
| Allow an unauthorized transition | Authorization or ownership invariant |
| Remove a concurrency restriction (lock, lease liveness check) | Single-writer invariant |
| Allow duplicate processing (drop a dedupe check) | At-most-once invariant |
| Resolve an unknown outcome before the external system decides | Honesty invariant |
| Alloy: delete a fact | An assertion turns `SAT` (counterexample) |

Use at least one mutant per invariant on formal runs; the auditor adds one of its own.

## Recording

For each mutant record the change, the invariant expected to fail, whether the
checker detected it, and the log path. An undetected mutant has three explanations:
the invariant is missing, the invariant is vacuous, or the mutant is equivalent (no
observable change). Fix the first two; justify the third in writing.

Worked example: the bundled payment pattern's first draft passed both of its
mutants, which exposed that the model tied the gateway's decision to local status.
See [payment](../patterns/payment/README.md).
