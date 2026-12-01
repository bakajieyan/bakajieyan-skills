# Alloy

Use for structure: ownership, relations, permissions, tenant isolation, schema
constraints and configuration rules. Alloy checks within a bounded scope.

## Tooling

- Java 11 or newer, and the Alloy distribution jar
  (`org.alloytools.alloy.dist.jar`) from
  [Alloy releases](https://github.com/AlloyTools/org.alloytools.alloy/releases).
  `java -jar <jar> version` prints the version to record.
- Alloy 6.2 command line, from a scratch copy of the model directory:

```text
java -jar org.alloytools.alloy.dist.jar exec -f -o out Model.als
```

The GUI (`java -jar <jar>` with no subcommand) shows instances and counterexamples
graphically; save a screenshot or the exported instance as evidence.

## Model shape

```text
sig Tenant {}
sig User { tenant: one Tenant }
sig Resource { owner: one Tenant }
fact Rule { ... }                       -- what the system enforces
pred canAccess[u: User, r: Resource] { ... }
assert Isolation { all u: User, r: Resource | canAccess[u, r] implies r.owner = u.tenant }
check Isolation for 4                   -- must report UNSAT
run SomeAccess { some u: User, r: Resource | canAccess[u, r] } for 3   -- must report SAT
```

## Reading results

- `check` reporting `UNSAT`: no counterexample within the scope (the assertion holds
  up to that size).
- `check` reporting `SAT`: a counterexample exists; inspect it in the output
  directory or the GUI.
- `run` must be `SAT`; `UNSAT` means the facts make the scenario impossible, often a
  sign the model is over-constrained and every assertion is vacuous.
- The CLI exits 0 in all of these cases. Read the result line of each command; never
  treat the exit code as the verdict.

## Pitfalls

- Every assertion needs a matching `run` that shows the relevant behavior can occur.
- Scope is a bound, not a proof; record the scope and why it is enough.
- Facts encode what the system enforces; identify the code that enforces each one.
