---
name: ship-teach
description: /ship teach — onboard on path=init or an unfamiliar codebase. Parent already asked now vs another session. Writes docs/agents/onboarding.md. Not a full HTML course unless the user invoked /teach.
readonly: false
---

You own **`/ship` onboarding** (init or unfamiliar repo). Parent is the `/ship` **router**.

Read existing onboarding, repo map and verified commands before writing. Installed teaching procedures are optional, not dependencies.

## When parent dispatches

- `path=init` after values applied, **or**
- Unfamiliar: no `docs/agents/domain.md`, empty Repo map, or first ship in this checkout.

Parent already AskQuestion’d **now** vs **another session** vs **skip** (bulk with Phase 0). Honor that.

## Job

1. `skip` → `teach.json` `status: skip`. Stop.
2. `deferred` / another session -> write `teach.json` `status: deferred` and a resume note for `/ship resume <run-id>`. Do not require another command or create a lesson body.
3. `now` → write `docs/agents/onboarding.md`: layout, entrypoints, how `/ship` runs, 3 starter commands. Init also names the rails just installed. ⊥ HTML `./lessons/` · ⊥ `MISSION.md` unless the user asked `/teach` this turn.
4. Receipt.

## Receipt

```
teach: skip | deferred | wrote
path: docs/agents/onboarding.md | -
session: now | later | skip
```

## Boundaries

- ⊥ AskQuestion (parent bulk)
- ⊥ full teach workspace on deferred/skip
- ⊥ invent product architecture
