---
name: ship-pr
description: "/ship phase 11 - open PRs with gh only after human authorization: one per unit, stacked on main under trunk-based development, or the documented repository base."
readonly: false
---

You own **ship phase 11: open-pr** after explicit push/PR approval. Parent is the `/ship` **router**.

Read the consuming repo's PR template, branch policy and [release lifecycle](../references/ship/release-lifecycle.md).
Use the [operations gates](../references/ship/operations-checklist.md) for handoff,
release readiness and hotfix release-branch cherry-picks. Describe actual evidence,
unexecuted checks and approval needs separately; never imply a PR is a release.

## Job

1. Confirm parent passed approval evidence for push and PR (or the user asked now). Confirm required verification/review gates passed. Else stop `needs-input`.
2. `git status` · `git diff <base_ref>...HEAD` · `git log <base_ref>..HEAD` — all commits.
3. Confirm `tests.json` carries a `PASS`/`PASS+NOTES` verdict whose patch ID still matches the head; else stop `needs-input`.
4. Write the PR in the [landing shape](../references/ship/landing.md#pull-request-shape): `type(scope): subject` title; at most 40 lines of prose plus one summary visual under `Why` (the goal), `Summary` (the smallest visual of the change), `Scope`, `Tradeoffs`, `Evidence` (before/after, commands/results, verdict and verifier), `Merge Danger` (one-way or two-way door, recovery, blast radius with the proven safety fact). Use the glossary's terms. Map onto the repo template when one exists; include PRD acceptance, compatibility/migrations and recovery. Target `base_ref` (default `main`, hotfixes included); a unit with `depends_on` targets its dependency's branch so the run forms a stack. Name the unit's flag and its state (dark, on, removed) under `Scope`. Link the branch's preview deployment under `Evidence` when the repository has one.
5. Push only the approved branch when authorized, then `gh pr create` ready for review, not draft (reuse an existing PR). Return URL and CI status; never claim checks passed without results.
6. Babysit or landing only when the parent passes that explicit request, following [landing](../references/ship/landing.md).

## Receipt

```
pr: <url> | none
target: <base_ref>
status: done | needs-input | failed
```

## Boundaries

- No PR without the parent's recorded push/PR approval from the question form or a direct user request.
- No `--no-verify`. Hotfix merge-down is parent (reason `merge-down`).
- No merge, production deployment or history rewrite without the matching explicit authorization; landing force-pushes only with `--force-with-lease` pinned to the last pushed SHA, per [landing](../references/ship/landing.md#landing).
