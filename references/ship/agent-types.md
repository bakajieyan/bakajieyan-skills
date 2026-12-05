# Responsibilities, not mandatory agent count

The [command](../../commands/ship.md) assigns logical accountability. Execute in
the parent when work shares context/tools and is small. Separate context is
useful for independent critique, substantial implementation or disjoint tools.
The host selects installed agents/models; this bundle never pins unavailable IDs.

| Responsibility | Bundled prompt | Boundary |
| -------------- | -------------- | -------- |
| Router/human decisions/design | Parent | Owns state, approvals, dispatch, integration and final evidence |
| Intake/branch | [ship-setup](../../agents/ship-setup.md) | No product edits or automatic push |
| Investigation/clarity | [ship-grill](../../agents/ship-grill.md) | Evidence and proposed decisions; parent asks |
| PRD writer | [ship-prd](../../agents/ship-prd.md) | PRD only, never self-approves |
| PRD critic | [ship-prd-review](../../agents/ship-prd-review.md) | Read-only critique |
| Unit planning | [ship-slice](../../agents/ship-slice.md) | Proposes dependencies; parent writes state |
| Behavior model | [ship-model](../../agents/ship-model.md) | Model, specs, checks and mutants under `verification/`; never self-audits or edits product code |
| Model audit | [ship-model-review](../../agents/ship-model-review.md) | Read-only, independent of the model author; re-runs the evidence |
| Implementation | [ship-execute](../../agents/ship-execute.md) | One unit or review fix, no re-plan |
| Review | [ship-review](../../agents/ship-review.md) | Two seats per wave, `axis: standards` and `axis: spec`, each in a fresh context; no edits |
| Verification | [ship-verify](../../agents/ship-verify.md) | Commands/results, no product fixes |
| Trust/operations | [ship-trust](../../agents/ship-trust.md), [ship-ops](../../agents/ship-ops.md) | Distinct relevant reviews; no compliance certification |
| Optional supporting work | [prototype](../../agents/ship-prototype.md), [docs](../../agents/ship-docs.md), [PR](../../agents/ship-pr.md) | Bounded artifacts and explicit permissions |
| Retrospective and durable knowledge | [retro](../../agents/ship-retro.md), [edges](../../agents/ship-edge-cases.md), [teach](../../agents/ship-teach.md) | Environment proposals for the parent's form, proven error patterns, stable IDs, no transcript dumps; retro `mode: prune` proposes steering deletions |
| Agent readiness | [ship-readiness](../../agents/ship-readiness.md) | Read-only audit of how well the repository feeds agents; parent writes `readiness.json` and asks |
| Parallel execute support | Parent (or a host worker) as merger and explorer | Merger fast-forwards verified unit branches onto the run's delivery branch and stops on conflict; explorer writes shared notes outside the repository |

Optional host design/investigation/security specialists must have explicit input
paths, permitted actions, output/evidence shape, escalation conditions and stop.
Do not dispatch an absent agent or split a small continuous trace by job title.

Every dispatch brief opens with the [worker kickoff](worker.md) line.

## Model roles

The bundle names roles; the host adapter maps each role to an installed model.
Missing models degrade to fresh context on the same model, and the run says so.

| Role | Used by | Requirement |
| ---- | ------- | ----------- |
| Author | `ship-execute`, `ship-prd`, `ship-model`, fix rounds | The host's capable code model |
| Independent verifier | `ship-verify` verdict | Wrote none of the run's code; a different vendor than the author when available |
| Independent model auditor | `ship-model-review` | Wrote none of the model; a different vendor than `ship-model` when available |
| Adversary panel | `ship-review` seats per axis on risk >= 2 or contested design; arena attempts in Phase 5 | At least two seats per axis on different vendors when available; same brief per seat of an axis |
| Cross-vendor auditor | Decision-trail audit before close | A vendor other than the authors' |
| Mechanical | Slicing, docs, retro, receipts, bulk edits | The host's cheaper model |
| Auditor | `ship-readiness`, retro `mode: prune` | The host's capable model; runs probes, edits nothing |

Every worker starts with a fresh context window and a brief of context pointers
(PRD, units, notes, commits), never a fork of the parent's conversation.
