# Release lifecycle

Local verification, PR creation, merge, release tagging and production deployment
are distinct states. Never report one as another. Existing repository policy wins;
the default branch policy below is installed only with approval through
[ship-init](../../skills/ship-init/SKILL.md).

## Trunk-based development (default)

`main` is the trunk: the only long-lived branch, the default `base_ref`, always
green and always releasable. There is no `dev`, `staging` or long-lived feature
branch to promote through or reconcile back into.

- **Short-lived branches.** One branch per unit, cut from `main`, landed within
  about a day (two at most) with a small diff. Rebase onto `main` at least daily
  and before review. A branch that outgrows this is split, not extended.
- **Preview per branch.** Each pushed branch gets its own isolated preview
  deployment; it is the QA/UAT environment a shared `staging` used to be.
- **Land small and often.** Squash merge with a Conventional Commit title. A
  multi-unit run lands as a stack of unit PRs, bottom-up, as each unit gets its
  verdict ([landing](landing.md#landing)), never as one run-long branch.
- **Dark launch.** Behaviour not ready for users merges behind a flag, default
  off. Each flag has an owner, a removal unit and a removal date; a released
  flag is deleted, not kept. Large or breaking changes use branch by
  abstraction (expand, migrate, contract) instead of a long branch.
- **Stop the line.** A red `main` is fixed forward or reverted before anything
  else lands. Reverting the offending commit is the default when a fix is not
  minutes away.
- **Release from trunk.** Production deploys `main`; Release Please tags it. A
  release branch is cut from a tag only to patch an older supported version:
  the fix lands on `main` first and is cherry-picked onto the release branch,
  the one cherry-pick this flow allows.

### Making trunk-based work with agents

Agents write code faster than people can review, decide and deploy it, so the
trunk only stays healthy when the work around the code is shaped for it.

- **Measure delivery, not output.** Productivity is how fast verified changes
  reach production: deploy frequency and merge-to-production lead time. Commit
  or PR counts are not the measure. Each landing appends a `landed` trail row so
  [flow metrics](continuity.md#flow-metrics) show whether a run landed
  continuously or saved everything for the end.
- **Small, well-specified units.** A unit an agent can finish without
  back-and-forth names its acceptance, the self-check commands and the bar
  ([worker kickoff](worker.md)). Detailed small units are what let several
  agents work through a backlog in parallel, each landing alone.
- **Fast local feedback first.** A branch proves itself before CI sees it: the
  self-check runs offline in minutes, with deterministic local fakes or mock
  services instead of live cloud dependencies. CI on `main` is the backstop, not
  the first signal. A slow or flaky loop is a [readiness](on-ramps.md#readiness)
  item, because it is what pushes branches past a day.
- **Bounded review load.** Reviewing agent output is harder than writing it,
  more so early in a career. Keep each PR reviewable in one sitting and lead
  with the summary visual ([PR shape](landing.md#pull-request-shape)); split a
  PR a reviewer cannot hold in their head.
- **Fast, reversible decisions.** Once code is cheap, decisions are the long
  pole. Flags make most product choices two-way doors: ship dark on the
  recommendation and flip later instead of waiting for a meeting.
- **Limit work in progress.** Run only as many parallel branches as can be
  reviewed and landed the same day. Unreviewed branches age past a day and
  break the flow; more agents than a person can review causes burnout, not
  speed.
- **Slow down to speed up.** Adopting trunk-based development usually dips
  output first: invest in tests, typed interfaces, clear tool error messages,
  local mocks and steering context before expecting the gain. Put that work in
  prefactoring units, not side quests.
- **Retire stale steering.** When an agent errs, add the missing context to
  steering files; when models improve, remove rules that only bloat context.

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
4. Build from a recorded revision/lockfile/toolchain and identify the immutable
   artifact by digest/version. Environment-specific config/secrets stay outside
   the artifact and logs. A squash merge creates a new commit, so production
   builds from `main`; require the branch to be up to date with `main` at merge,
   so the merged tree is the tree the preview proved. Deploy that one `main`
   artifact; never rebuild a different candidate for production.
5. The branch's preview proves the candidate: smoke, integration and
   critical-journey checks against isolated, production-like configuration.
   A new push or a rebase onto a moved `main` needs a fresh preview and
   revalidation, not inherited green.
   What an isolated preview cannot prove (shared data, real traffic, production
   integrations) moves to the rollout: flags, canary or progressive exposure.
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

- Hotfix: an ordinary trunk change, expedited. Revert the bad commit or fix
  forward on a short branch from `main`, with reproduction, approved short PRD,
  targeted tests, its own preview, independent review, required CI, recovery
  owner and authorized expedited release. Flipping the responsible flag off is
  the fastest recovery when the change shipped dark. Open branches rebase onto
  the fixed `main`; nothing else needs reconciling.
- QA rejection: record the defect and fix it on the same branch; the new push
  gets a new preview. Never patch a preview environment by hand.
- Commits pushed during QA change the candidate; the preview and its checks
  rerun before approval.
- Failed release: restore service first using the approved recovery plan, preserve
  evidence, then file owned corrective work and qualified knowledge updates.
