# Expand -> migrate -> contract under rolling deploys

Method: TLA+ ([spec](ExpandContract.tla), [config](ExpandContract.cfg)).

| Item | Content |
| ---- | ------- |
| Models | Schema with old/new column; instances upgraded one at a time (v1 old only, v2 dual-write, v3 new only); backfill; contract; rollbacks |
| Invariants | `ColumnsExist` (no running version references a missing column), `ReadNewNeedsBackfill`, `NoOldOnlyWriterAfterBackfill`, `TypeOK` |
| Assumptions | Backfill is idempotent and completes atomically from the model's view; dual-write writes both columns in one transaction |
| Seeded mutant | Delete the "every instance is v3" guard from `Contract` -> `ColumnsExist` violated in one step |
| Known limits | No liveness (rollbacks may cycle); no long-running transactions spanning a deploy; a single table |

Rolling back to old-only writes after the backfill is not allowed; the model forces
that choice into the open. After `Contract`, recovery is roll-forward only.
Implementation tests: mixed-version integration test with v2 and v3 instances; the
contract migration ships as a separately deployable unit.

Last checked: TLC 2.19, three instances: 18 distinct states, no error; mutant detected (exit 12).
