# Structured model

Write this before any TLA+ or Alloy. A checker only verifies what the model
contains; this procedure exists to find what an author would otherwise forget.

## Contents

1. **Actors** - users, services, workers, schedulers, external systems.
2. **States** - every state of each stateful entity, including transient
   (processing, unknown) and terminal ones (expired, cancelled, refunded).
3. **Transitions** - from, to, event, guard; include recovery and reversal paths.
4. **Events** - requests, callbacks, timers, retries, operator actions, deploys.
5. **Preconditions and postconditions** of each transition.
6. **Invariants** - `INV-n`, each a sentence that must hold in every reachable state
   (safety), eventually (liveness) or for every structure (structural), each citing
   the PRD acceptance IDs it protects.
7. **Failure scenarios** - what breaks, where, and the state it leaves behind.
8. **Recovery** - retry, reconcile, compensate, roll back or escalate, per failure.
9. **Assumptions and external dependencies** - what the model trusts about vendors,
   networks, clocks, databases and humans.
10. **Known omissions** - what is deliberately not modeled and why.

## Enumeration

- States: list them from code, schema enums, vendor docs and the PRD; reconcile the
  lists. A state in code but not in the model is a finding.
- Transitions: build a from/to table; every empty cell is either impossible (say
  why) or a missing transition.
- Boundaries: zero, one, many; first and last; limits and quotas.
- Concurrency: which actors can act at the same time on the same entity.
- Liveness: which operations must eventually finish, and under what fairness.

## Failure questions

Answer each, or record it as an omission with a reason:

- What happens if the request times out?
- What happens if the same event arrives twice, or out of order?
- What happens if two operations act on the same entity simultaneously?
- What happens if the system crashes between two steps of one operation?
- Can the operation be retried, and is the retry safe?
- Can the operation be reversed, and what state does reversal leave?
- What happens if an external dependency is unavailable or slow?
- Can the system recover without manual intervention? If not, who acts?
- What does an operator or attacker see, and what can they change?

## Hand-off

The model goes to the independent auditor before any check is trusted. Translate
it to a spec only after the audit questions have answers.
