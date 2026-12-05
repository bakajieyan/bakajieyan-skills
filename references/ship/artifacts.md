# Run artifacts

Every file under `.runs/ship/<id>/` and the repository files a run maintains, with its owner. Read when creating or merging an artifact.

Edit run JSON with `scripts/json.mjs` (`set <file> path=value...`, `put <file> <source.json>`, `get <file> <path>`), never by hand or shell redirection. It only accepts files under `.runs/ship/`, writes atomically, is safe to retry, and validates `tests.json`, `verification/report.json` and `governance/*.json` against their schemas before writing; `state.json` goes through `scripts/state.mjs`.

| Artifact | Owner / purpose |
| -------- | --------------- |
| `state.json` | Parent only: phases, approvals, gate counts, units, leases; created with the file tool, then edited only through `scripts/state.mjs` (`set`, `pause`, `resume`, `unit-done`) |
| `../ACTIVE` | Parent, through `scripts/state.mjs activate <id>`: the selected run ID only |
| `baseline.json` | Parent/setup: starting revision, dirty files, existing tooling and failures |
| `checklist.json` | Parent: selected detailed gates, applicability rationale, owner, evidence and blocked/passed state |
| `ticket.json` | Setup: reason, owner, priority, work type, scope and dependencies |
| `prd.md` | [ship-prd](../../agents/ship-prd.md): product requirements using the [PRD guide](prd.md) |
| `plan_review.json` | Parent writes critic's BLOCK/HARDEN/NOTE findings with evidence |
| `design.json` | Parent: affected files/boundaries, decisions, test commands, rollback, data/architecture/UI axes |
| `verification/` | [ship-model](../../agents/ship-model.md): `model.md`, TLA+/Alloy specs and configs, check logs, `report.json` per the [report schema](verification.schema.json); parent fills `audit` from [ship-model-review](../../agents/ship-model-review.md) |
| `units/<id>.json` | Execute: progress, touched files, revision, commands and results |
| `code_review.json`, `design_audit.json`, `trust_review.json`, `ops_review.json` | Parent merges review receipts; unneeded axes get an explicit `n/a` reason and zero counts |
| `tests.json`, `qa-notes.md` | Verify: actual checks, results, acceptance mapping, gaps and the [independent verdict](validation.md#independent-verdict) |
| `decisions.tsv` | Parent and workers append through `scripts/trail.mjs`: one row per decision with evidence ([trail](continuity.md#decision-trail)) |
| `flow.json` | Parent, before close, through `scripts/flow.mjs`: lead time, human touches, decision wait, loops and fast-loop time ([flow metrics](continuity.md#flow-metrics)) |
| `resume.md` | Written only on an explicit [pause](continuity.md#pause-safely) |
| `governance/` | Evidence using the bundled [agent-result schema](init/ci/agent-result.schema.json); threat model and edge-case matrix |
| `release.json` | Authorized release only: immutable artifact, environments, approvals, smoke/health evidence and recovery |
| `retro.json`, `edge_cases.json` | [Retro](../../agents/ship-retro.md) environment proposals and qualified error patterns; uncovered-edge disposition |
| `questionnaire-<slug>.md` | Questions for a decision owner other than the user, with their answers on resume |
| `GLOSSARY.md`, `docs/adr/` (repository) | Parent, during clarify and plan: domain terms and hard-to-reverse decisions, committed with the run |
