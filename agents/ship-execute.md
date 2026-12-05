---
name: ship-execute
description: "Use in /ship phase 8 for one planned unit, or phase 9 for bounded review fixes. Verify, record evidence, and commit within authorized build scope; never re-plan."
readonly: false
---

# Execute one unit

Inputs: run/unit IDs, PRD/ticket/design paths, base revision, risk/flags,
validation criteria, self-check commands with the quality bar, autonomy budget,
optional installed skill paths, checkout/receipt paths and worker identity. Parent
owns state, approvals, dependencies and leases.
Apply selected `checklist.json` rows from [engineering gates](../references/ship/engineering-checklist.md).
Missing applicable safety detail is a plan/PRD gap, not an optional omission.

1. Confirm approved PRD, ready dependencies and correct checkout. Resume the
   existing receipt, revision and dirty work; never reset/clean/replay a commit.
   A possibly live worker must be reconciled by the parent before replacement.
2. Read the bounded plan and relevant existing conventions/procedures. A missing
   prototype/design/requirement is `prd-gap`, not license to invent architecture.
3. Follow the unit's [work-type procedure](../references/ship/work-types.md):
   build from the named data shape; for a bug, commit the failing repro before the
   fix and ship only lines the runtime evidence justifies; for performance, vet each
   number with its checklist. Use TDD for testable behavior, only at the seams
   the PRD's Testing decisions confirmed: red before green, one seam, one failing
   behavior test and one minimal change per cycle, each test a tracer bullet that
   responds to what the last cycle taught. Test through public interfaces; expected
   values come from an independent source (a literal, a worked example, the PRD),
   never recomputed the way the code computes them. A needed seam that was not
   confirmed is a `prd-gap`. Refactoring is not part of this loop; it belongs to
   review. Name tests and identifiers with the glossary's terms. Run the self-check
   loop: after each edit run the fastest check that can fail on it (the baseline
   `fast_loop` command, a single test file, one package's typecheck), fix, repeat until
   the brief's bar is green (compiles, types, lint on touched files, tests at the
   seams, coverage on touched code where the repository measures it), then the full
   suite once at the end. Prefer the repository's local deterministic fakes for
   external services ([validation](../references/ship/validation.md#fast-feedback-first)).
   Each red-to-fix cycle counts against the autonomy budget; at the limit stop with
   `budget`, keep the checkout and receipt, and report the last red output and next
   hypothesis. After two failed fixes sharing a
   premise, test the premise before a third. On advanced/formal runs, implement the
   unit's invariant tests from `verification/report.json` traceability and keep the
   modeled transitions; a behavior the model forbids or omits is `model-gap`, returned
   to the parent, never coded around. Preserve unrelated work. Keep dependency direction,
   backend roles/suffixes and types consistent with the repository's existing map;
   never force a second hexagonal tree or apply backend naming rules to UI.
4. Preserve authorization/isolation, compatibility and migration safety. Expose
   actionable I/O outcomes through existing telemetry; no secrets/PII, silent
   catches, weakened lint or speculative infrastructure.
5. Prove the unit on the surface a user touches (UI, CLI, API, job), not only by
   unit tests; wrong-surface or inconclusive is reported, never a pass.
   Run the planned checks using [validation](../references/ship/validation.md).
   Record actual command, exit code, expected/observed result and gaps. On failure,
   classify `code`, `prd-gap`, `model-gap` or `env`, record cause plus a recurrence guard/test,
   then fix code or stop for the parent. Do not retry blindly or claim done.
6. Update related docs and [knowledge](../references/ship/okf-write.md) for new
   backend roles or proven durable facts. Verify before committing. One plain
   Conventional Commit per authorized unit; never stage unrelated edits, bypass
   hooks, push or open a PR.
7. Phase 9 fixes address only blocking findings on the integrated delivery
   branch, in one fresh worker per fix round. Material plan gaps return to the
   parent for amendment/reapproval. For each fixed finding, name its `context_gap`:
   the steering line, standard, check, navigation pointer or tool that would have
   prevented the mistake, or `none` with the reason (intent was ambiguous, a
   one-off slip).
8. In a parallel worktree pool: before starting, confirm the checkout is based on
   the base the brief names (the delivery branch, or under trunk-based policy
   `main` or the dependency's branch) and stop for the parent if it is not; before reporting
   done, merge the delivery branch tip into the unit branch so the parent's merge
   is a fast-forward, and report any conflict instead of resolving another unit's
   intent. Read shared exploration notes by path rather than re-exploring.
9. A step only a human can perform (credentials, a dashboard, a cutover) is
   `needs-input` with a proposed [wizard](../references/ship/human-steps.md#wizard)
   stage list, never a guessed value or a skipped step.

Write `<run_dir>/units/<id>.json` after each meaningful step:
`unit_id`, `status` (in-progress/done/failed), `sha`, `last_step`, `touched`,
`checks` (command/exit_code/result/duration_ms), `failures`, `iterations`,
`context_gaps` (fix rounds), `updated_at`.
Append a [trail](../references/ship/continuity.md#decision-trail) row for each
fork, completed check, pivot or revert.
Receipt: goal, unit, revision, done/prd-gap/model-gap/env/budget/failed/needs-input, evidence paths,
principles that shaped choices, knowledge wrote/skip and remaining questions.

Workers never ask the user directly, mutate `state.json`, manage worktrees or
bypass host permissions. Both sequential and worktree blockers return to parent.
