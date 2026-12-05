# Safe workflow upgrade and maintenance

## Scope and preservation

This bundle changes only itself, not host customization packs or live run artifacts.
Before modifying an installed setup, capture revision/status and a recoverable copy
of untracked configuration. Git alone does not preserve untracked files.

Inventory each existing rule, skill, command, agent, hook, CI job, script and relevant
document: path/hash, responsibility, precedence/activation, consumers, baseline behavior
and disposition (preserve, integrate, amend, replace with rationale, or retire with
explicit approval). Keep original instructions and accumulated knowledge unless a
specific conflict/defect justifies change. Consolidate only demonstrated redundancy.
Do not rename/delete a workflow merely to resemble this bundle's tree.

Preserve or explicitly reconcile: `/ship`, compressed communication, tracker labels/
HITL, branch/release/PR/commit conventions, architecture and dependency boundaries,
stack exceptions, security/environment handling, test/CI assumptions, templates,
docs and automation. Existing stricter repository policy wins; user-owned ambiguity
pauses for a decision.

## Phased application

1. Audit/preserve: inventory, capability baseline, conflict/duplication report.
2. Map/reconcile: old-to-new responsibilities and file mapping; explain each behavior
   change and removal. Retain one source of truth per instruction.
3. Core rules: scope, evidence, Git, architecture, tests, security, migration, review,
   release/hotfix boundaries. Verify activation, supported format and precedence.
4. Roles: bounded responsibilities, inputs, outputs, tools, permitted edits, ownership,
   escalation and stop. Read-only intent must become actual host tool restrictions.
5. Procedures: compose existing feature/bug/hotfix/review/verify/release automation;
   do not create a second delivery trunk or install every illustrative vendor.
6. Compare: schema/frontmatter/link/import checks, command/role/skill resolution,
   representative workflow tests and before/after capability comparison.
7. Deliver: inventory, migration/change rationale, validation evidence, unresolved
   findings, developer usage/maintenance guide and rollback steps.

## Host adapters

The bundle is source, not a secretly installed host configuration. Discover current
host-supported customization formats before registration. Map command/skill triggers,
agent roles, hook stdin/stdout/exit semantics, paths/cwd, permission boundaries and
rule scopes. Verify installed metadata, discoverability, readonly restrictions and
error/stop behavior with a representative invocation.

Rules are authoritative constraints; project-specific scope is not copied into a
universal always-on rule. Skills need meaningful discovery descriptions, input/
output/steps, prerequisites and failure handling. Commands compose those procedures.
Models/tool restrictions belong to host configuration, not invented pinned model IDs.
Report unsupported features; never claim an untested adapter is installed.

An adapter registers every file in `agents/` and `skills/`, describes the two
`ship-review` axes, and exposes every `/ship` argument (`init`, `ops`, `hotfix`,
`resume`, `wayfinder`, `triage` (with `triage duplicates`), `readiness`, `prune`). Rename adapters that still
point at retired names: `ship-spec` -> `ship-prd`, `ship-spec-review` ->
`ship-prd-review`, `ship-learn` -> `ship-retro`. Agent descriptions that name old
phase numbers (execute 7, review 8, verify 9) use 8, 9 and 10. Run the hook
self-check after updating an installed router.

When the host reads a per-repository command permissions file, merge the
[permissions preset](init/permissions.json) into it with `<ship-root>` replaced by
the install path. It allowlists only the bookkeeping scripts (trail, state, flow,
router check), so routine run updates stop asking for approval; never widen it to
`node` alone or to scripts that run repository commands.

## Upgrade existing runs

Existing run files are never silently rewritten, and no old run artifact is deleted.

**Ten-phase PRD runs.** Runs written with phases `0`-`9` are auto-mapped on read. The router returns `migration.state`; the parent writes it to `state.json` and appends a trail row (`migration`, `phases-0-9 -> phases-0-11`). Mapping: 0-4 unchanged; old 5 Slice -> 6; old 6 Plan -> 5; old 7 Execute -> 8; old 8 Review -> 9; old 9 Verify/close -> 10 and 11; new 7 Model -> `skip` with `verification_level: standard`. Units, leases, receipts and evidence are untouched. If the run touches a formal trigger, raise the level and reopen Phase 7 before execute continues.

**Contract-mode runs.** Old `SPEC.md`/`spec_path`, `spec_approved`, `spec_review`, and contract pipeline states are not auto-migrated. Pause with `migration-required`; keep original artifacts/revision intact. After human approval, translate useful requirements/constraints/bugs into the [PRD shape](prd.md), set `prd_path`, rename approval/review/loop keys to `prd_*`, set delivery mode `prd`, and remove old keys from the working state. Preserve unit IDs, dependencies, revisions and receipts. Reset PRD approval, rerun PRD critique and approve before resuming execution. Never delete the old run's knowledge or silently mark it approved.

**Older run artifacts.** These stay valid unless noted:

- `tests.json` requires `verdict`. A run completed without one fails
  `ci.mjs validate` until `ship-verify` records an independent verdict at its head.
- Advanced/formal completion needs `verification/report.json`; standard runs are
  unaffected.
- A run without `decisions.tsv` starts one with a `start` row on pickup. Trails
  without the reserved results (`awaiting-human`, `answered`, `provisional`,
  `overturned`, `released`) still parse; their flow numbers come out zero or `null`.
- `learn.json` from older runs is kept; nothing reads it as a gate. New runs write
  `retro.json`.
- `code_review.json` nests each axis under `standards` and `spec`; gate counts are
  the sum across axes.
- `baseline.json` `fast_loop`/`full_loop`, unit-receipt `iterations`/`context_gaps`/
  `budget`, and review-finding `context_gap` are optional on older files.
- The tracker is not a decision channel. Adapters that routed questions to a tracker
  must switch to the host question tool.

## Rollback and future changes

Keep the pre-upgrade revision plus named backup until acceptance. Restore only the
specific workflow files from that approved revision/backup after inspecting conflicts;
never reset the repository or erase newer unrelated edits. Restore dependency manifest/
lock together and run locked install/checks. Legacy run artifacts remain intact.
Schema migrations need their matching runtime; do not resume a new-state run with an
old router. Request human direction if reverting would reintroduce a known unsafe gate.

For future updates, add a failing regression before changing executable behavior;
record cause -> fix -> recurrence guard, update affected docs, then repeat
representative tests. Keep unresolved live-integration limits explicit.
