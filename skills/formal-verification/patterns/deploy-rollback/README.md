# Canary deploy with approval and rollback

Method: TLA+ ([spec](DeployRollback.tla), [config](DeployRollback.cfg)).

| Item | Content |
| ---- | ------- |
| Models | Old/canary/new serving state; health probes; human approval; promotion; rollback; recorded outcome |
| Invariants | `PromotionNeedsApproval`, `PromotionNeedsHealthyCanary`, `SuccessMeansServingNew`, `RollbackMeansServingOld`, `TypeOK` |
| Assumptions | The artifact is immutable (same build promoted); probes observe real traffic health; rollback restores the previous artifact |
| Seeded mutant | Drop `approved` from `Promote` -> `PromotionNeedsApproval` violated |
| Known limits | One environment; no partial traffic percentages; data migrations are modeled separately (see expand-contract) |

Implementation tests: promotion without approval is refused by the pipeline; a failing
probe after promotion rolls back and the release record says `rolled_back`, never `success`.

Last checked: TLC 2.19: 18 distinct states, no error; mutant detected (exit 12).
