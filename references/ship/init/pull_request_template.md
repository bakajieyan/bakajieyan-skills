## Summary

<!-- What and why. Conventional Commits title on the PR. -->

## Scope and acceptance

<!-- Issue and PRD reference; included/excluded behavior and affected consumers. -->

| Acceptance | Implementation / proving evidence |
| ---------- | --------------------------------- |
| AC-1 | |

## Risk

<!-- /ship `state.json` risk 0–5 + change_flags -->

- Risk: <!-- 0 docs · 1 trivial · 2 feature · 3 API/DB · 4 security/privacy · 5 production -->
- Flags: <!-- code / api / database / sdk / webhook / security / privacy / docs_only -->

## Test plan

- [ ] Behavioral tests
- [ ] Tenant A ↛ Tenant B (if tenant-scoped)
- [ ] Docs / changelog if public behavior changed
- [ ] No secrets in the diff
- [ ] Evidence under `.runs/ship/<id>/governance/` when risk ≥ 2
- [ ] Human approval if risk 5

## Verification evidence

<!-- Actual commands/CI links, revision, results and any unrun checks. -->

## Compatibility, rollout and recovery

<!-- API/schema consumers, migration/backfill order, flags, immutable artifact,
preview link and checks, health checks, rollback or roll-forward trigger and
responsible owner. Say not-requested when this PR does not deploy. -->

**Base:** `main` (trunk, hotfixes included), the dependency's branch for a stacked unit, or the documented repository base.
**Flag:** name and state (dark, on, removed), or none.
**Merge:** repository policy (default Squash and Merge with a Conventional Commit title); required checks and independent review.
