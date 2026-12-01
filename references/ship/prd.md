# PRD guide

One product requirements document per delivery run: `state.prd_path`, normally
`.runs/ship/<id>/prd.md`. It replaces the separate planning-contract track.
Do not confuse removing that workflow with removing API/schema compatibility.

## Required content

Scale the detail to risk. A small bug can use one bullet per heading; a large
feature needs scenarios and boundary details. Omit irrelevant detail with a reason,
not placeholder prose. Write in the repository's glossary vocabulary
([domain docs](okf-write.md#domain-glossary-and-adrs)) and respect ADRs in the area.

```markdown
# <Outcome>

## Problem and objective
- The problem from the user's perspective, owner, ticket/evidence.
- The solution from the user's perspective and observable success.

## User stories
1. As a <actor>, I want <capability>, so that <benefit>.
   Thin work may skip this heading; a feature lists every actor and path,
   including failure and admin paths.

## Scope and exclusions
- Included behavior and explicit non-goals (out of scope).
- Dependencies and affected apps/packages/services/data/consumers.

## Acceptance criteria
- AC-1: Given <context>, when <action>, then <measurable outcome>.
- AC-2: Invalid/unauthorized/failure case and expected recovery.

## Implementation decisions
- Modules built or changed and the interfaces they expose, schema changes,
  API contracts, architectural decisions and developer clarifications.
- No file paths or code; they go stale. Exception: a prototype snippet that encodes
  a decision more precisely than prose (state machine, reducer, schema, type shape),
  trimmed to the decision and marked as from a prototype.

## Constraints and boundaries
- Compatibility, valid inputs/limits, failure responses and state transitions.
- Security/privacy/data-integrity constraints; accessibility where relevant.
- Existing architecture/tooling constraints; unknowns and decision owners.

## Testing decisions
- Seams: the public boundaries tests run at, highest first and as few as possible,
  each with one line on what it catches and what it misses. Existing seams beat new ones.
- What a good test is here: external behavior only; expected values from an
  independent source (a literal, a worked example, the spec), never recomputed.
- Prior art: similar tests already in the repository.

## Verification
| Acceptance | Seam | Scenario | Method/command | Expected result |
| ---------- | ---- | -------- | -------------- | --------------- |
| AC-1 | ... | ... | unit/integration/e2e/static/manual | ... |

## Rollout and recovery
- Migration/backfill/compatibility sequence, flags and blast radius.
- Release checks, health signals, rollback/roll-forward trigger and owner.
- Not deploying this run? State that explicitly; do not invent a release.
```

Design decisions and file-level steps belong in `design.json`, not a duplicate PRD.
Units cite acceptance IDs and explicit dependencies in state; status is not a PRD task table.
Research cites its source and uncertainty. Bugs include reproduction/expected/actual;
performance work includes baseline, target and measurement method.

## Review and approval

Writer owns PRD edits; critic emits BLOCK/HARDEN/NOTE with repository/source evidence.
Parent writes `plan_review.json`, updates `gates.prd_review`, and obtains product approval
in `gates.prd_approved`. The approval form also confirms the seams under
Testing decisions; no test is written at an unconfirmed seam. BLOCK means no
execution. A material change resets approval.
Approval evidence lives in the run log/review receipt (who, when, channel and revision).

Failure learning stays in unit/test/review evidence: symptom -> cause -> correction ->
recurrence test or clarified acceptance. Amend this PRD only when the intended behavior
was wrong or incomplete; do not turn every implementation bug into new product scope.
