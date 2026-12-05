# Decision trail, pause and pickup

## Decision trail

Each run keeps `<run_dir>/decisions.tsv`, one row per decision, append-only.
Columns: `ts`, `phase`, `decision`, `why`, `evidence`, `result`. Cells are single
lines; evidence is a pointer (commit SHA, `path:line`, artifact path, PR), never a
paragraph. Write rows in plain words a teammate reads at a glance.

Append with the bundled helper, which writes the header, stamps the time, strips
tabs and newlines, and neutralizes spreadsheet-formula prefixes:

```text
node <ship-root>/scripts/trail.mjs .runs/ship/<id>/decisions.tsv <phase> "<decision>" "<why>" "<evidence>" "<result>"
```

Several rows go in one call: write a JSON array of five-cell arrays with the file
tool, then run `node <ship-root>/scripts/trail.mjs <decisions.tsv> --rows <rows.json>`.
A row identical to the one before it is skipped, so a re-run after a permission
prompt cannot duplicate the trail.

Log forks chosen, units completed with their check result, pivots and reverts with
their trigger, blockers, gates fixed and human decisions received. Skip the trivial.
These `result` values are reserved because [flow metrics](#flow-metrics) count them:

| `result` | Row |
| -------- | --- |
| `awaiting-human` | The run paused on a question form; `decision` starts with the door, `[one-way]` or `[two-way]` |
| `answered` | The form's answers arrived; one row per answered form |
| `provisional` | A two-way door decided on its recommendation after clarify, pending confirmation in the next form |
| `overturned` | The human chose differently on a provisional decision; the revert follows as a normal fix |
| `landed` | A unit PR merged to `main`; one row per landing, evidence is the merge SHA |
| `released` | The change reached production under an authorized release |
A wrong row is superseded by a new row, never edited. When a new session adds to an
existing trail, its first row uses phase `start` and names the agent or session.

Before close, the parent audits the trail against what happened: every row maps to a
real decision with resolving evidence, and an unlogged fork or pivot gets a row. Then
a reviewer from a different model vendor than the authors reads the trail and run
artifacts and flags weak evidence, skipped verification, risky choices and gaps. The
final report ends with an `Attention` section that names the reviewer model and lists
each flag against specific rows, or says `no flags`.

## Flow metrics

Productivity is how fast verified changes reach users, and once agents write the code
the long poles are usually waiting on decisions, review and slow checks. Before close,
derive the run's flow numbers from the trail:

```text
node <ship-root>/scripts/flow.mjs .runs/ship/<id>
```

It writes `<run_dir>/flow.json`: `lead_time_ms` (first trail row to `released`, or
`null`), `landings` and `first_landing_ms` (first trail row to the first `landed`,
or `null`), `elapsed_ms`, `human_touches`, `pauses`, `open_pauses`, `decision_wait_ms`
and `human_wait_share`, `provisional_decisions` and `overturned_decisions`, loop
iterations from `state.json`, `units_done`, and `fast_loop_ms` from `baseline.json`.
The close-out report quotes them as measured. A high wait share points at decision
speed; one landing at the very end of a multi-unit run means it did not work
trunk-based; many overturned provisional decisions mean a door was mis-tagged; repeated
review-fix loops or a slow fast loop are retro and [readiness](on-ramps.md#readiness)
candidates. Numbers describe this run; they are never a target to game.

## Parallel runs

Keep agents busy instead of watching one. Run separate `/ship` runs side by side,
each in its own checkout (a worktree or clone) with its own branch and its own
`.runs/ship/ACTIVE`; never point two runs at one checkout or branch. Feed the queue
from [triage](on-ramps.md#triage) or a [wayfinder](on-ramps.md#wayfinder) map. Runs
that depend on each other run in sequence, not in parallel.

Reviewing agent output is the human's bottleneck and fastest route to burnout. Cap
work in progress at three runs waiting on the same human by default (the repository
may set its own number); start the next run when one closes. Answer one-way-door
forms first, and keep each PR small enough to review in one sitting, per
[landing](landing.md#pull-request-shape).

## Phase boundaries

A phase ends when its completion evidence exists. The gap before the next phase is
the only place to decide what happens to the context built so far; mid-phase,
continue or split the remaining work into workers. Work the tree top to bottom; the
first yes wins.

1. **Continue** when the next phase needs this one as a primary source, or enough
   sharp context remains (about 150k tokens on current models) for it to fit.
   Clarify into PRD into plan into slice is the standard yes: keep it in one window so
   the PRD and units build on the reasoning, not a summary of it. Rule this out first.
2. **Clear** when nothing here bears on what comes next. Clearing relevant context
   loses the reason behind decisions; the diff cannot give it back.
3. **Hand off** only when the work travels: a new harness, a new directory or repo,
   a colleague, or a side task forked mid-phase. Write the handoff to the OS temp
   directory (`$TMPDIR`, else `/tmp`; `%TEMP%` on Windows), reference artifacts by
   path instead of repeating them, name the skills the next session should load, and
   redact secrets and personal data. Inside one run, an explicit pause uses
   [pause safely](#pause-safely) instead.
4. **Delegate** a task scoped tightly enough to run unattended (review, research,
   one unit) to a worker with a fresh context window and a brief of context
   pointers. Never fork the current conversation into a worker.
5. **Compact** otherwise, with an instruction naming what the next phase needs.
   It is the default at the bottom, not the first reach: a summary is a secondary
   source and can be confidently wrong about a decision it flattened.

Each execute unit starts fresh from its brief. The retro reads the session it looks
back on before that context is cleared, or its log afterwards.

## Pause safely

Explicit only. "Keep going" or an unattended instruction means do not pause.

1. Stop at a safe boundary: finish or back out of the current atomic step, start
   nothing new, cancel nested workers through the host.
2. Take no irreversible action to pause: no new push or PR.
3. Make work durable: commit uncommitted unit edits as one `wip:` commit on the run
   branch, noting a broken tree in one body line. Update the unit receipt.
4. Write `<run_dir>/resume.md`: intent, current phase and unit, what is verified,
   what is not, next action, key files and gotchas. Point at the trail instead of
   repeating it.

## Session pickup

The prior trail is authoritative input. Do not redo verified work.

1. Read `state.json`, `resume.md` if present, the trail's last rows and the unit
   receipts. Read a long prior transcript only within this workspace, through a
   worker that returns a reduced timeline.
2. Reconstruct operational state: branch, checkout, `git log` and `git diff` against
   `base_ref`, open questions and decisions.
3. Name the resume point by comparing done against planned. Do not rerun completed
   repros or checks except to verify an inherited claim on the real artifact.
4. Add a `start` row to the trail and continue from the router.
