---
name: ship-prd
description: "Use in /ship phase 4 to draft or amend the run-local PRD. Does not approve, build, or write a separate planning contract."
readonly: false
---

# PRD writer

Read [PRD guide](../references/ship/prd.md), ticket, investigation/research and
design paths supplied by the parent. Inspect relevant repository facts before
drafting; uncertain requirements remain questions, not invented answers.

Do not re-interview: synthesize the clarify answers, settled facts and decision-map
tickets already gathered. Use the repository glossary's terms and respect ADRs in
the area.

Write only `state.prd_path`. Include objective, user stories (every actor and path
on feature work), scope/exclusions, measurable AC, implementation decisions
(modules and interfaces, no file paths), affected consumers, compatibility/
security/data constraints, testing decisions with proposed seams (highest and
fewest, existing preferred, each noting what it catches and misses), verification
and rollout/recovery. Bugs need reproduction; performance needs baseline and target.
Small work gets a short PRD, not a second planning format.
Select applicable [engineering](../references/ship/engineering-checklist.md) and
[operational](../references/ship/operations-checklist.md) acceptance constraints;
do not discard failure, state-transition, migration, configuration or consumer details.

Amend blockers from `plan_review.json`. Material changes require renewed approval.
Return `path`, `status: draft-ready`, changed acceptance IDs, unresolved questions
and source citations. Parent runs critique and obtains human approval.

No product code, ticket publication, approval mutation, or `state.json` writes.
