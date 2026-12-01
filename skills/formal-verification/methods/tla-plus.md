# TLA+ with TLC

Use for behavior over time: workflow states, interleavings of concurrent actors,
retries, timeouts, duplicate delivery, leases, deploy and rollback, liveness.

## Tooling

- Java 11 or newer, and `tla2tools.jar` from the
  [TLA+ releases](https://github.com/tlaplus/tlaplus/releases). The VS Code TLA+
  extension bundles the same tools. Record the TLC version line from the output.
- Run from a scratch copy of the spec directory: TLC writes a `states/` directory
  and, on a violation, trace files next to the spec.

```text
java -XX:+UseParallelGC -cp tla2tools.jar tlc2.TLC -workers auto -config Spec.cfg Spec.tla
```

Useful options (TLC 2.19): `-coverage 1` (per-action coverage every minute),
`-metadir <dir>` (keep `states/` out of the spec directory), `-simulate` with
`-depth N` (random traces when the state space is too large; finding nothing is not
exhaustive evidence and must be reported as simulation).

## Spec shape

```text
---- MODULE Spec ----
EXTENDS Naturals, FiniteSets
CONSTANTS ...                      \* bounded in the .cfg
VARIABLES ...
vars == <<...>>
TypeOK == ...                      \* every variable's domain
Init == ...
Action(x) == /\ guard /\ var' = ... /\ UNCHANGED <<others>>
Next == \E x \in S : Action(x) \/ ...
Spec == Init /\ [][Next]_vars /\ WF_vars(Action)   \* fairness only for liveness
Invariant == ...
Property == P ~> Q                  \* leads-to
====
```

Config (`Spec.cfg`):

```text
CONSTANTS
    Workers = {w1, w2}
    MaxDeliveries = 3
SPECIFICATION Spec
INVARIANTS TypeOK Invariant
PROPERTIES Property
CHECK_DEADLOCK FALSE   \* only when terminal states are legitimate; say why
```

## Reading results

- `Model checking completed. No error has been found.` plus the
  `N states generated, M distinct states found` line is a pass for these bounds.
- `Error: Invariant X is violated.` or `Error: Temporal properties were violated.`
  is followed by the behavior that reaches it, state by state; that trace is the
  counterexample to triage. The process exits non-zero.
- `Deadlock reached` means no action is enabled; decide whether that state is a
  legitimate end or a missing transition.
- Parse or semantic errors cite `line, col`; a common one is using `<=` or `+`
  without `EXTENDS Naturals`.

## Pitfalls

- Every action must say what does not change (`UNCHANGED`), or TLC lets it vary.
- An invariant that holds in every state of any design is vacuous; mutate to prove it bites.
- Bounds too small hide interleavings; increase until the state count stops
  revealing new behavior, and record why the chosen bound is enough.
- Liveness needs fairness assumptions; state them as assumptions in the report.
- The model is not the code: keep the invariant-to-test traceability.
