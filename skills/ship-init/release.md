# Release — this repo

<!-- Written by /ship init. Agents read this before merging or tagging. -->
<!-- When copying to docs/agents/release.md, change the policy link target to
../../ship/references/ship/release-lifecycle.md and adapt branch names to repo policy. -->

**Policy:** [`../../references/ship/release-lifecycle.md`](../../references/ship/release-lifecycle.md) · host configuration

## Trunk-based development

| Branch | Role |
| ------ | ---- |
| `main` | Trunk: production, default `/ship` `base_ref`, always green and releasable — the **only** long-lived branch and the only one Release Please watches |
| `feature/*` · `fix/*` · `hotfix/*` | One unit each, cut from `main`, landed within about a day; each gets an isolated preview deployment for QA/UAT |
| `release/x.y` | Optional, cut from a tag only to patch an older supported version; fixes land on `main` first, then are cherry-picked |

- Squash merge with a Conventional Commit title. Rebase onto `main` daily and before review.
- A multi-unit change lands as a stack of unit PRs, bottom-up, each as soon as it is verified.
- Unfinished user-facing work merges dark behind a flag with an owner, a removal unit and a removal date.
- A red `main` stops the line: fix forward within minutes or revert the offending commit.

## Release Please

- Workflow: `.github/workflows/release-please.yml`
- Config: `release-please-config.json`
- Manifest: `.release-please-manifest.json`
- Input: Conventional Commits from `/ship` execute (`feat:`, `fix:`, `feat!:`)

## Local

```
git checkout main && git pull --ff-only
git checkout -b feature/<ticket>-<slug>
git fetch origin && git rebase origin/main   # daily and before review
# push → preview deploys → PR → squash merge to main
```

These are examples, not authorization to switch a dirty/shared checkout.
Push, merge and production deployment require explicit approval.

## Deployment and observation

Build one immutable artifact from a recorded revision/lockfile/toolchain.
Require preview smoke/critical journeys on the branch, protected production
approval, rollout health signals and a recovery owner. Use flags, canary or
progressive rollout for what an isolated preview cannot prove. Record actual
deployment/health evidence; Release Please tags and local green tests do not
prove production success.

Database changes need expand, migrate/backfill, validate and delayed contraction.
Rollback is not assumed to restore deleted data; document recovery separately.
