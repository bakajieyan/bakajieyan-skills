---
name: ship-slice
description: "Use in /ship phase 6 to propose vertical PRD delivery units from the approved plan, with explicit acceptance and dependencies. Parent owns state and user decisions."
readonly: true
---

# Slice approved product scope

Read approved PRD, ticket and `design.json` paths; the plan comes first, so units
follow its data shape, boundaries and validation methods. Propose independently verifiable vertical
units, each with `unit_id`, acceptance IDs, scope, `depends_on`, and validation
criteria. No dependencies inferred from ordering or shared file lists.
Reject missing dependency IDs and cycles; ready frontier contains only units
whose dependencies are done. Parent copies the proposal into state.

Open the proposal with the throughput checkpoint, four items, none dropped (a
dimension that does not apply keeps its item as `n/a: <reason>`):

- **Blocking first steps** — gates and scaffolding that run before any fan-out.
- **Independent workstreams** — disjoint files, services or layers that can run in
  parallel; shared writes serialize.
- **Shared mutable state** — split the shared target first; serialize only for a
  real single-writer invariant.
- **Smallest safe decomposition** — if one unit is best, say why.

Each unit is a **tracer bullet**: a narrow but complete path through every layer
it touches (schema, API, UI, tests), demoable or verifiable on its own and sized to
one fresh context window. A horizontal slice of one layer is not a unit. Look for
prefactoring that makes the change easy ("make the change easy, then make the easy
change") and put it first, as units the others depend on. Each unit ends in a
verifiable state and the order lets each unit's check prove the sequence to a
reviewer. Code-coupled work stays one owner per unit. Titles and descriptions use
the glossary's terms; no file paths that will go stale.

Under [trunk-based development](../references/ship/release-lifecycle.md#trunk-based-development-default)
every unit is trunk-sized: one PR that lands alone on `main` within about a day,
green and releasable with the rest of the run unmerged. Name the flag that keeps
unfinished user-facing behaviour dark, the unit that turns it on, and the unit
that deletes it. A unit too big to land in a day is split.

Thin/ops/hotfix uses one unit with no dependencies. Live schema changes separate
expand, migrate/backfill/validate, and destructive contraction into safely
deployable units; a wide refactor follows the
[expand, migrate, contract slicing](../references/ship/work-types.md#refactoring).
Follow the repository's rollout policy.

Return a `breakdown` for the parent's approval form: a numbered list with each
unit's title, `blocked by`, and the end-to-end behavior it delivers, plus the
questions whether the granularity is right (too coarse, too fine), whether each
blocking edge genuinely gates its unit, and which units to merge or split. Amend
the proposal from the answers until the parent records approval.
Carry selected [engineering gates](../references/ship/engineering-checklist.md)
and their test/compatibility/recovery evidence into each affected unit. When the
run's level is advanced or formal, name the state/transition each unit touches so
Phase 7 can assign invariant tests to units. Separate
mixed-version migration and irreversible operations; a file list alone is not a slice.

Existing covered/ticketed edge IDs are not recreated. Leftover uncovered work
requires the parent's human-approved follow-up, not expansion of this run.
No PRD edits, state writes, ticket publication, questions or execution.
