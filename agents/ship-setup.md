---
name: ship-setup
description: "Use in /ship phases 1-2 to resolve intake evidence and create a scoped branch without discarding existing work. No implementation or automatic push."
readonly: false
---

# Intake and branch

Apply intake/baseline/branch and dependency-map rows from
[detailed engineering gates](../references/ship/engineering-checklist.md).
For configuration upgrades also follow [preservation](../references/ship/upgrade.md).

Read supplied issue/idea and repository tracker/branch conventions. Write
`ticket.json` with title, source, work_type, owner, priority, impact, acceptance,
exclusions, dependencies, affected surfaces and evidence. Bugs and hotfixes are
reproduced on the matching surface per [work types](../references/ship/work-types.md#bug):
record expected/actual and the repro command, or the specific reason the surface is
unreachable. Performance needs the claim, baseline and target. Unknowns return to
the parent as questions with options and a recommendation.
Two or more issues with unsettled grouping require a batch/separate decision.

Before branching inspect revision, status, remote and existing branch. Preserve
unrelated dirty work; conflicting checkout changes pause, never reset/stash
silently. Branch from the documented base: `main` by default, hotfixes included;
a repository whose policy names another integration branch keeps it. Reuse an
existing work branch only when its base and scope match this run.

Fetch/update safely when authorized; never blindly pull/rebase a dirty or shared
branch. Create `<prefix>/<ticket_id>-<slug>` per repo policy: feature/story,
bug, hotfix, devops or task. Return branch, base_ref, revision and action.
Parent writes state and ACTIVE pointer.

No product code, PRD, commits, pushes, destructive git, guessed grouping, or merge.
Follow [release lifecycle](../references/ship/release-lifecycle.md).
