# Execute procedure (Phase 8)

The parent reads this before the first execute dispatch. The router invariants in the
[command](../../commands/ship.md#execute-and-resume) still hold.

## Briefs

Feed workers; do not babysit them. Every execute brief carries the self-check commands (fastest first, from `baseline.json` and the unit's `validation_evidence`), the quality bar (compiles, types, lint on touched files, tests at the approved seams, coverage on touched code where the repository measures it) and an autonomy budget: default 8 red-to-fix iterations within the unit lease. A worker returns at green, at budget exhaustion (`budget`, work kept in place) or on a classified blocker, never to confirm a reversible step. Separate runs proceed side by side only as [parallel runs](continuity.md#parallel-runs), one checkout each, under the human's work-in-progress cap.

Pass sources by range, not whole. A source over about 50 KB (a transcript, a long conversation, a spec dump) gets one section index in the run directory, topic to line range, written once by the parent or the explorer; each brief names only the ranges its unit needs and the worker reads those ranges.

## Pool and leases

Default `execute_pool: sequential`; select isolated worktrees only when supported and approved. One live worker per unit. Ready units have all `depends_on` in `done_units`; never infer dependencies from list order.

Before fanning out units that share quantities, names, rates or interfaces, the plan gives each shared value one owning unit and records it in a register the briefs cite. A worker that needs a value it does not own uses the register's figure or returns a proposed change; it never invents a local one. Parallel writers otherwise drift (the same cap or rate stated three ways) and review pays for it.

With an approved worktree pool, the units form a task graph: dispatch a fresh worker for every unit on the ready frontier, each in its own worktree branched from the run's delivery branch. Optionally first dispatch one explorer worker that writes notes on the relevant code and external docs to a directory outside the repository (the run directory's `notes/` or the OS temp directory), and pass those paths in every unit brief. When a worker reports done, the merger (parent, or a host worker) re-runs the unit's self-check, fast-forwards its branch onto the delivery branch (rebasing a finished unit's branch in its own worktree when the tip moved), records the merge in the trail, runs `state.mjs unit-done` to update `done_units` and the frontier, and dispatches newly ready units. Every integration step is safe to re-run. A conflict stops the merger for the parent; it never resolves another unit's intent. Clean up pool worktrees only after their receipts and commits are integrated.

Parent writes `execute_run_id`, `started_at`, `lease_until`, `checkout_path` on dispatch. Default lease 7,200,000 ms; heartbeat window 600,000 ms. Hooks append events only, not gates or leases.
An expired lease plus a recent hook heartbeat means reattach the same worker; otherwise inspect worker status, receipt, revision and dirty checkout before redelegating on that checkout. Never start a second worker while the old one may still be alive.
Done/fail clears worker/lease fields but keeps revision and evidence. Failure does not auto-requeue. Resume reads the unit receipt and finishes remaining work; no reset, clean, replayed commit, or worktree deletion.

## Implementation and failure

Execute uses TDD at the approved seams (red before green, one slice per cycle, no tautological tests; refactoring waits for review), surgical edits, existing conventions, targeted validation, and [knowledge updates](okf-write.md). Failure -> classify code / PRD gap / model gap / environment -> record cause and a recurrence guard in run evidence -> fix or escalate. After two failed fixes that share a premise, write the premise down and test it directly before a third. A PRD gap goes to the writer and human approval, not an execute-time rewrite; a model gap reopens Phase 7.

Fix rounds, retries and the next ready unit go to a fresh worker carrying the original brief, later directives and the prior receipt; reattach to an existing worker only for state that lives in it (its checkout, uncommitted edits or a running process). An explicit pause and a later pickup follow [continuity](continuity.md): durable `wip:` commit plus `resume.md`, and pickup trusts the trail instead of redoing verified work.

## Integration

Under [trunk-based development](release-lifecycle.md#trunk-based-development-default) each unit's branch is its PR branch: an independent unit branches from `main`, a dependent unit from its dependency's branch, so the run is a stack rather than one delivery branch. Review and the verdict cover each unit PR at its own head, and a verified unit lands per [landing](landing.md#landing) while later units are still executing; rebase the rest of the stack onto `main` after each landing. Otherwise, integrate worker commits onto the delivery branch before review/verify. Conflicts pause for the parent; review-fix uses that branch, not another worktree pool. A verified unit gets a plain Conventional Commit; no internal requirement IDs in product code or commit subjects, no `--no-verify`, push or PR from execute.
