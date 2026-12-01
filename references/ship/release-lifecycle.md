# Release lifecycle

Local verification, PR creation, merge, release tagging and production deployment
are distinct states. Never report one as another. Existing repository policy wins;
the default branch policy below is installed only with approval through
[ship-init](../../skills/ship-init/SKILL.md).

## Default environment flow

`feature -> dev -> staging -> main`: integration, QA/UAT, production.
Feature branches start at integration; production code hotfixes start at `main`.
Use the repository's linear-history merge policy. Promote the reviewed commits
without silently cherry-picking or widening the release candidate.

Dirty/shared branch or rebase conflicts -> pause with evidence. Never reset,
clean, amend others' commits or force-push by default. History rewrite needs
explicit approval even if an example elsewhere suggests `--force-with-lease`.
Push/PR, merge, promotion, destructive migrations and production deploy each
require authorization for that operation.

## Delivery gates

1. Intake -> approved PRD -> bounded plan -> verified units.
2. Integrated review and required CI: affected-package lint/types/tests/build;
   API/schema compatibility, security, migration and real journey checks when relevant.
3. PR uses the repo template: reason, scope, acceptance evidence, migration/
   consumer impact, risks, rollout and recovery. Independent review and protected
   checks must pass. Approval does not waive missing evidence.
4. Build once from a recorded revision/lockfile/toolchain. Identify the immutable
   artifact by digest/version and promote that artifact across environments.
   Environment-specific config/secrets stay outside the artifact and logs.
5. Staging smoke, integration and critical-journey checks prove the candidate.
   A changed artifact needs revalidation, not inherited green.
6. Authorized production rollout: named owner, health window, metrics/logs/traces,
   actionable alerts, kill switch/canary/progressive rollout when supported.
7. Observe and close only after smoke and health evidence. On degradation,
   execute the approved rollback/roll-forward trigger; record result and follow-up.

Database changes use expand -> migrate/backfill -> validate -> contract. Do not
assume a code rollback can restore deleted data. Define recovery/backup checks
and delay destructive contraction until consumers have migrated.

## Release evidence

Write run-local `release.json` only for requested release work:

```json
{
  "status": "pending",
  "revision": "<sha>",
  "artifact": "<immutable identity>",
  "owner": "<responsible owner>",
  "approvals": [],
  "environments": [],
  "health": [],
  "recovery": { "trigger": "<signal>", "action": "<approved plan>", "owner": "<owner>" },
  "follow_up": []
}
```

Attach actual commands/CI/deployment links, timestamps and results. Status:
pending/released/rolled-back/failed. No release requested -> final QA says
`not-requested`; do not manufacture artifact or deployment evidence.
Missing deployment access means pending, never released.

## Release Please

Optional automation on production (`main` default): one continuously updated
release PR, changelog/version/tag/GitHub Release driven by Conventional Commits.
It is not a branching strategy, deployment engine or production-health check.
Use the bundled [presets](init/) after adapting stack and repository policy.

## Hotfix and rejection

- Hotfix: narrow production fix, reproduction, approved short PRD, targeted tests,
  independent review, required CI, recovery owner and authorized expedited release.
  Reconcile the landed fix back into staging/integration with approval and tests.
- QA rejection: record defect and fix through the normal delivery branch; no
  unreviewed patch directly on staging.
- More integration commits during QA do not enter the frozen candidate unless
  explicitly approved and revalidated.
- Failed release: restore service first using the approved recovery plan, preserve
  evidence, then file owned corrective work and qualified knowledge updates.
