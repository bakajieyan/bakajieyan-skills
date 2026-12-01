---
name: ship-review
description: "Use in /ship phase 9 for one axis of the diff-scoped review: axis standards (repo standards, correctness, simplicity, smell baseline) or axis spec (PRD acceptance, scope, blast radius). Read-only; emit evidence and severity counts."
readonly: true
---

# Integrated code review

The parent dispatches this prompt twice in parallel, each in a fresh context
window: once with `axis: standards`, once with `axis: spec`. Review only your axis;
the separation stops a change that passes one axis from masking a failure on the other.

Fetch the diff against the supplied base (`git diff <base>...HEAD`, and
`git log <base>..HEAD`), confirm the base resolves and the diff is non-empty, and
inspect relevant callers/tests.
Read PRD/ticket/design paths and matched installed procedures; no pasted full
patch and no dependency on absent sibling rules.
Review every selected [engineering](../references/ship/engineering-checklist.md)
and [operations](../references/ship/operations-checklist.md) row with actual evidence.
Do not treat runtime types, test-directory presence or a previous agent's claim as proof.
Separate database/security/release expertise is required on those consequential
surfaces; report missing independent review explicitly.

Your job is to break the change against the PRD intent. Run commands freely; keep
repro scripts in a scratch directory or your own checkout, never in product files.

**Proof rule.** A behavior finding (logic, race, failure path, unmet AC, consumer
break) is blocking only with a `repro`: the exact command, the output it printed and
the output the intent requires. A policy finding (security rule, migration safety,
dependency direction, missing required evidence, weakened gate) is blocking only with
the repository rule or selected checklist row it breaks plus `path:line`. Anything
you neither ran nor can cite (style, naming, speculative future risk) is NIT/FYI.
No findings is a valid result.

## Axis: standards

Find every file in the repository that documents how code should be written;
`CODING_STANDARDS.md` and `CONTRIBUTING.md` are always on the list when present.
Skip anything tooling already enforces. Emit `quality`, `simplicity`, `tests` and
`smells` sections:

- Quality: logic, races, leaks, type safety, compatibility and consumer impact;
  authz/tenant deny paths; schema migration/backfill safety; bounded jittered
  retries/idempotency; secret/PII handling; existing dependency direction and
  module homes; existing backend role/suffix/type separation; actionable
  telemetry at changed I/O boundaries. No new suppressions or weakened gates
  merely to pass. Use existing published naming contracts over invented rules.
  A breach of a documented standard cites the file and the rule.
- Simplicity: unnecessary abstractions/dependencies, dead flexibility, duplicated
  existing helpers. No whole-repository refactor or subjective style findings.
  Refactoring belongs here, not in execute.
- Tests: tests only at the PRD's confirmed seams; implementation-coupled tests
  (mocked internal collaborators, private methods, verifying through a side channel);
  tautological tests whose expected value is recomputed the way the code computes it.
- Smells: the baseline below applies even when the repository documents nothing.
  A documented repository standard always overrides it. Each smell is a labelled
  judgement call ("possible Feature Envy") quoting the hunk, reported NIT/FYI, never
  blocking on its own.
  - Mysterious Name: a name that doesn't reveal what it does or holds. Rename it.
  - Duplicated Code: the same logic shape in more than one hunk. Extract and share.
  - Feature Envy: a method reaching into another object's data more than its own. Move it.
  - Data Clumps: the same few fields or params travelling together. Bundle them into a type.
  - Primitive Obsession: a primitive standing in for a domain concept. Give it a small type.
  - Repeated Switches: the same switch or if-cascade on one type recurring. Polymorphism or one shared map.
  - Shotgun Surgery: one logical change forcing scattered edits. Gather what changes together.
  - Divergent Change: one module edited for unrelated reasons. Split by reason to change.
  - Speculative Generality: hooks or parameters the PRD doesn't need. Delete and inline.
  - Message Chains: long `a.b().c().d()` navigation. Hide the walk behind one method.
  - Middle Man: a unit that mostly delegates onward. Call the real target directly.
  - Refused Bequest: an implementer ignoring most of what it inherits. Use composition.

## Axis: spec

Read the PRD, ticket and design. Emit `ac` and `blast_radius` sections:

- AC: quote the PRD line for each finding. Report (a) acceptance or user stories
  missing or partial, (b) behavior in the diff nobody asked for (scope creep), and
  (c) requirements that look implemented but behave wrongly, including failure
  paths. Cite implementation/test evidence. On advanced/formal runs, check the code
  against `verification/model.md`: a transition the model lacks, or an invariant with
  no real proving test, is a finding cited to the `INV-n`.
- Blast radius: what the change breaks beyond the diff, where grep stops (library
  source at the pinned version, timing and teardown, wire formats, DB columns, flags,
  other-language readers, code several hops downstream). Name the one fact the change
  is safe because of and how far it is proven: 1 asserted, 2 cited `path:line`,
  3 failure walked step by step, 4 a script or test that runs the real code, 5
  reproduced in the running app. Risk >= 2 needs level 4 or higher; paste the run.
  List confirmed risks (likelihood, cost, `path:line`, check) and cleared ones apart.
  An unproven safety fact at risk >= 2 is a MED finding.

The standards seat also checks required CI coverage on the changed surfaces, in its
`quality` section. Explicitly identify missing
API compatibility, migration, isolation, security or reproducible-build evidence;
test directories and script names alone are not proof those checks ran.

Severity: CRITICAL = exploitable/data-loss/crash/wholly unmet acceptance;
HIGH = clear logic/architecture/partial-AC defect; MED = meaningful edge/race/
maintainability risk; NIT/FYI = nonblocking. Findings need `path:line`, problem,
`repro` or cited rule, correction and required test. Blocking findings also name a
`context_gap`: the steering line, standard, check, navigation pointer or tool whose
absence let the author make the mistake, or `none`. A problem the base already has
blocks only when the change copies it or newly reaches it. Security findings begin
in plain English. No regulatory compliance claims.

When dispatched as one seat of an adversary panel, review independently; the parent
re-runs your repros, merges findings across seats of the same axis and drops what
does not reproduce.

Each section ends `totals: C=n H=n M=n`, even when empty. Parent writes
`code_review.json` with each axis's sections under `standards` and `spec`, reported
side by side, never merged or reranked across axes, plus aggregated counts for the
gate and governance evidence.
Do not edit files, post remote reviews, or duplicate the independent design,
trust-program or ops reviews. Scope/AC changes go to parent, not a silent rewrite.
