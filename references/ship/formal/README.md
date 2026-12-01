# /ship workflow model

[ShipWorkflow.tla](ShipWorkflow.tla) with [ShipWorkflow.cfg](ShipWorkflow.cfg)
models the run-level gates of phases 0-11. `CanLeave` mirrors the router in
`hooks/lib/ship-run.mjs`; every other action is an event that can arrive out of
order (PRD critique and amendment, model audit, waiver, review findings, fix rounds,
verdicts, release authorization). Worker ownership is modeled separately by the
[lease pattern](../../../skills/formal-verification/patterns/lease/README.md).

| Invariant | Meaning |
| --------- | ------- |
| `ApprovedBeforePlanning` | No planning or later phase without PRD approval and zero blockers |
| `ModelGateBeforeExecute` | Advanced/formal runs reach execute only with an audited model that is clean or waived |
| `CurrentAuditBeforeExecute` | That audit covers the current PRD, not one replaced by an amendment |
| `RiskApprovedBeforeExecute` | Risk 5 needs separate approval before execute |
| `ReviewCleanBeforeVerify` | Verification starts only after review findings are resolved |
| `FreshPassBeforeRelease` | Release phase needs a passing verdict newer than the last code change |
| `ReleaseNeedsAuthorization` | Release needs explicit authorization and a passing verdict |
| `ClosedMeansVerified` | Closing needs phase 11, a passing verdict and PRD approval |

## Run it

Agents run the model manually (no bundled runner). With Java 11+ and a
`tla2tools.jar` from the [TLA+ releases](https://github.com/tlaplus/tlaplus/releases):

```text
java -XX:+UseParallelGC -cp tla2tools.jar tlc2.TLC -workers auto -config ShipWorkflow.cfg ShipWorkflow.tla
```

Run it from a scratch copy of this directory; TLC writes `states/` and trace files
next to the spec. Re-run after any change to router guards, phases or approvals and
update the record below.

## Mutants that must fail

| Change | Expected violation |
| ------ | ------------------ |
| Drop `(~riskFive \/ riskApproved)` from `CanLeave(7)` | `RiskApprovedBeforeExecute` |
| `Amend` keeps `verdict` | `FreshPassBeforeRelease` |
| `Amend` keeps `modelDone`, `modelBlock`, `waived` | `CurrentAuditBeforeExecute` |

Equivalent mutant (no observable change): `Advance` not marking `stale` on 7 -> 8,
because every path back to execute already resets the verdict.

## Scope and limits

Thin/ops/hotfix phase skips, init runs, unit graphs, review axes and the loop bounds
are not modeled; the router's unit tests cover them. The model proves properties of
these guards under its assumptions, not of the router code; keep both in step.

Last checked: TLC 2.19: 450 distinct states, no error; all three mutants detected (exit 12).
