# Release — this repo

<!-- Written by /ship init. Agents read this before promoting or tagging. -->
<!-- When copying to docs/agents/release.md, change the policy link target to
../../ship/references/ship/release-lifecycle.md and adapt branch names to repo policy. -->

**Policy:** [`../../references/ship/release-lifecycle.md`](../../references/ship/release-lifecycle.md) · host configuration

## Branches

| Branch | Role |
| ------ | ---- |
| `dev` | Integration — default `/ship` `base_ref` |
| `staging` | QA / UAT |
| `main` | Production — **only** branch Release Please watches |

Promote the same commits: `feature/*` → `dev` → `staging` → `main`. Rebase and Merge. ⊥ cherry-pick. ⊥ skip an env.

## Release Please

- Workflow: `.github/workflows/release-please.yml`
- Config: `release-please-config.json`
- Manifest: `.release-please-manifest.json`
- Input: Conventional Commits from `/ship` execute (`feat:`, `fix:`, `feat!:`)

## Local

```
git checkout dev && git pull --ff-only
git checkout -b feature/<ticket>-<slug>
# land PR → dev (Rebase and Merge)
```

These are examples, not authorization to switch a dirty/shared checkout.
Push, merge, promotion and production deployment require explicit approval.

## Deployment and observation

Promote one immutable artifact from a recorded revision/lockfile/toolchain.
Require staging smoke/critical journeys, protected production approval, rollout
health signals and a recovery owner. Use progressive rollout/kill switches when
supported. Record actual deployment/health evidence; Release Please tags and
local green tests do not prove production success.

Database changes need expand, migrate/backfill, validate and delayed contraction.
Rollback is not assumed to restore deleted data; document recovery separately.
