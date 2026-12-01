# Enable tenancy rules (SaaS consuming repo)

Parent node during `/ship init` rail 7 — or later when `enterprise` / user says this repo is multi-tenant SaaS.

## Apply

In the host's tenancy or isolation rule, enable always-on application. Preserve its existing body.

```yaml
alwaysApply: true
```

If the host has no tenancy rule, add the isolation constraint to its agent entry point.

Write `docs/agents/tenancy.md` (one screen):

```markdown
# Tenancy

This repo is multi-tenant. Tenant isolation constraints are always active.
Isolation test: Principal A ↛ Principal B.
Procedure: tenancy and identity-access review.
```

## Verify

- The host's tenancy or isolation rule is always active
- `docs/agents/tenancy.md` exists

⊥ flip the **pack source** unless this workspace *is* the consuming SaaS app and the user confirmed.
