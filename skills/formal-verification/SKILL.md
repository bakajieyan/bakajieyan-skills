---
name: formal-verification
description: "Adaptive behavior modeling and formal verification for /ship phase 7: pick a verification level from risk and surface, write a structured model, check it with TLA+ (TLC) or Alloy, triage counterexamples, mutation-test the spec and report evidence. Use for state machines, concurrency, retries/idempotency, money, ownership/leases, tenant isolation or critical migrations. Not for UI layout, CRUD or naming."
---

# Formal verification

An agent skill tells an agent what to do; a model states what the system is allowed
to do, and a checker explores every reachable state of that model. Both are needed,
plus runtime enforcement and tests in the real code. A passing check proves the
model under its assumptions, never completeness or the production code.

## When

| Level | Applies | Required evidence |
| ----- | ------- | ----------------- |
| `standard` | Risk 0-1 | PRD acceptance, static checks, unit/integration tests, schema validation. Phase 7 is skipped |
| `advanced` | Risk >= 2 without a formal trigger | Structured model, invariants traced to acceptance, property-based or state-transition tests, failure-scenario analysis, independent audit |
| `formal` | Risk >= 3 with at least one trigger | Everything in advanced, plus a TLC or Alloy check, counterexample triage, mutation testing and an independent audit that re-runs the evidence |

Formal triggers: a state machine or lifecycle; concurrent writers or parallel
workers; retries, timeouts or duplicate delivery; money or billing; task ownership
or leases; distributed coordination; tenant ownership rules; a critical data
migration. Repository policy or the human may raise the level; lowering a formal
level needs a recorded human waiver.

## Method selection

| Problem | Method | Status in this bundle |
| ------- | ------ | --------------------- |
| Workflow states, interleavings, retries, distributed protocols, liveness | TLA+ with TLC ([guide](methods/tla-plus.md)) | Supported |
| Structure: ownership, relations, permissions, tenant isolation | Alloy ([guide](methods/alloy.md)) | Supported |
| Algorithm or function correctness with proofs in code | Dafny | Not bundled; record as an option, do not claim it ran |
| Deep mathematical properties | Lean 4 | Not bundled |
| Message-passing protocols | SPIN/Promela | Not bundled |
| Unexpected inputs at runtime | Property-based tests in the repo's test framework | Supported (advanced level) |

Pick the smallest method that covers the trigger. A run may use TLA+ for behavior
and Alloy for structure; it never needs every method.

## Steps

1. Confirm the level the parent set and the trigger it rests on.
2. Write the [structured model](workflows/structured-model.md) in
   `verification/model.md` from the [template](templates/model.md). No spec before
   the model exists; the model is what the auditor challenges for omissions.
3. Look for a [verified pattern](patterns/README.md). Reuse only after checking each
   assumption against this system; record the result.
4. Advanced: turn invariants into property or state-transition tests assigned to
   units. Formal: write the spec and config, run the checker as the method guide
   shows, keep the full output as a log.
5. Triage each counterexample: model bug, design flaw (plan amendment) or a finding
   only the human can accept. Never weaken an invariant or shrink bounds to pass.
6. Formal: run the [mutation pass](workflows/mutation.md); every mutant must fail.
7. Write `verification/report.json` (schema: `references/ship/verification.schema.json`
   in the bundle) with invariants, checks, counterexamples, mutants, traceability,
   coverage, assumptions and known omissions.
8. An independent auditor re-runs the evidence and challenges completeness before
   execute; invariant tests are proven in execute and re-run in verify.

## Output shape

```text
<run_dir>/verification/
  model.md          structured model (actors .. omissions)
  <Spec>.tla/.cfg   TLA+ spec and TLC config (formal)
  <Model>.als       Alloy model (formal, structural)
  logs/<check>.log  full checker output per run
  report.json       evidence for audit and CI validation
```

## Boundaries

- Stack-agnostic: the same procedure for any language or framework.
- Specs and logs live in the run directory; durable reusable models go to the
  pattern library only with assumptions, invariants, a detected mutant, known limits
  and a recorded check.
- Agents run TLC/Alloy themselves; missing Java or tool jars is an explicit evidence
  gap, never a pass. Record exact command, tool version, result and state count.
- The author never audits its own model; the parent owns levels, waivers and state.
- Do not model formatting, naming, simple CRUD or UI layout.
