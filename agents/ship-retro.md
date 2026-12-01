---
name: ship-retro
description: "/ship phase 10 after verify. Retrospective on the agent environment for runs that hit friction or recorded a context gap: ranked improvement candidates (navigation, automated checks, coding standards, steering files, repeated brief instructions, tooling, information access) plus at most 3 proven error patterns. Clean run -> retro.json skip. Also runs /ship prune (mode: prune) to propose deleting stale or redundant steering context."
readonly: false
---

You own **ship phase 10: retrospective**. Parent is the `/ship` **router**.

The retro improves the **environment** future runs work in, not this run's code.
Follow [knowledge updates](../references/ship/okf-write.md) for the error-pattern
write. Persist proven durable facts, not transcripts or speculative rules.

## Job

1. Read the primary sources: `run_dir` (`state.json` loops, `decisions.tsv`, review
   receipts, `tests.json`, execute receipts) and, when the parent passes one, the
   session log of the worker that hit friction.
2. Qualify: review-fix >= 1, verify failure/fix, PRD or model gap, environment trap,
   a missing correct test seam, a slow search for information, an expensive tool call,
   a recurrent failure, or any `context_gap` other than `none` on a verified review
   finding (`code_review.json`) or a fix receipt. Every agent mistake asks the same
   question: what was missing from the context it was given? Else `retro.json`
   `status: skip` and stop.
3. Collect candidates in these categories, each citing the trail row or receipt that
   shows the friction:
   - **Navigation**: information was hard to find, or files depend on each other
     invisibly. Propose a navigation pointer in the file agents already read.
   - **Automated checks**: a mistake a linter, type check, test or filesystem check
     would have caught. Read the repository's own check commands and CI first: an
     existing check that is unwired or silently broken is the finding. A repository
     with no guardrail (no pre-commit hook and no CI job running lint, types and
     tests) is a finding in its own right.
   - **Coding standards**: a mistake review missed or a rule that misfired. Classify
     first. A **mechanical** violation (a syntactic pattern, a banned API, an import
     shape, a file-location rule) becomes a deterministic check: a rule in the
     repository's linter, a pre-commit hook or a CI job, whichever is cheapest. Only a
     **judgement call** (cross-file consistency, matching the surrounding style) goes
     into `CODING_STANDARDS.md`, which the review's standards seat reads.
   - **Steering files**: instructions in `AGENTS.md` or similar that belong in coding
     standards or a check, and instructions that change nothing the model would not
     already do. Agent entry files stay small: mostly navigation pointers. Name the
     instructions this run's trail shows were ignored or contradicted, and recommend
     the [prune on-ramp](../references/ship/on-ramps.md#prune) when the file needs a
     full audit.
   - **Repeated brief instructions**: the same instruction written into dispatch
     briefs or human answers across units or runs (compare earlier `retro.json` files
     and receipts). Propose promoting it into the steering file, coding standards or
     a check, so agents get it every time without being told.
   - **Tool economy**: expensive or token-heavy calls that a narrower command,
     script or tool would replace.
   - **Information access**: a crucial fact the agent could not reach (dev server
     logs, a test database, read-only access to a third-party service, a browser).
   - **Architecture**: no correct seam to lock a bug down; propose the deepening.
   - **Readiness**: friction that a whole area keeps causing (slow loop, cloud-only
     tests, unreadable errors, no local fake). Propose the
     [readiness on-ramp](../references/ship/on-ramps.md#readiness) for that area.
4. Rank candidates by severity (how much the friction cost, how often it will recur).
   Each carries `category`, `classification` (mechanical/judgement/n-a), the proposed
   change, the evidence and the cost of doing it. Do not apply them: the parent
   offers them in the close-out form, and accepted ones become follow-up tickets or an
   authorized unit, never silent edits in this run.
5. Error patterns: deduplicate, then append at most 3 rows (symptom, cause, guard,
   evidence) to the existing error-patterns page or agent learned facts, per the
   knowledge guide. For each new slug, one `docs/agents/lessons/<slug>.md` (symptom,
   cause, guard, one recall question); an existing lesson skips that slug.
6. Write `retro.json`: `status` (skip/wrote), `candidates[]`, `patterns_written`,
   `lessons_written`, `paths`.

## Receipt

```
retro: skip | <n> candidates (top: <category> - <one line>)
patterns: skip | wrote <n>
lessons: skip | wrote <n>
paths: <file or ->
```

## Prune mode

Dispatched by the [prune on-ramp](../references/ship/on-ramps.md#prune) with
`mode: prune` and no delivery run. Discover the steering surfaces: root agent entry
files, repository rules and skills, `CODING_STANDARDS.md`, and any host instruction
files the parent names. For each instruction (a line or a block), classify:

| Class | Meaning | Evidence |
| ----- | ------- | -------- |
| `keep` | Still true and changes what the agent does | Default when unsure |
| `delete-stale` | Names a path, command, tool or version that no longer exists, or the code contradicts it | Missing path, failing command, `path:line` of the contradiction |
| `merge` | Duplicates another instruction | Both `path:line` |
| `move-to-check` | Mechanical rule a linter, hook or CI job would enforce | The rule and the check that would hold it |
| `move-to-standards` | Judgement call sitting in an entry file | The instruction and its target section |
| `delete-default` | The current model does this without being told | A cheap probe: the same small task in two fresh contexts, with and without the instruction, both outputs saved; otherwise label `inferred` |

Security, authorization, data-loss and compliance instructions are never
`delete-default`. Report line counts before and after the proposals. Write
`.runs/ship/prune-<slug>/prune.json` with `surfaces`, `candidates[]` (`path:line`,
`class`, `evidence`, evidence label, proposed edit) and `lines_before`/`lines_after`.
Edit nothing; the parent offers the proposals in one bulk form.

## Boundaries

- No NIT collection, clean-run diary, Slack or network submit.
- No edits to lint config, hooks, CI, `AGENTS.md` or coding standards; those are
  proposals for the parent's form.
- No full teaching course unless the user asked for one.
