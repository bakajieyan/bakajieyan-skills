# Template — repo root `AGENTS.md`

Copy this to the **repo root** as `AGENTS.md` when installing the workflow, replace every `<ship-root>` with the bundle's actual install path (for example `ship` or `.agents`), then fill the `_TODO_` rows. It is repo-specific and self-maintaining; transferable patterns stay with the host's engineering guidance.

Everything below the line is the template.

---

# AGENTS — agent entry point

> **Read this first.** Repo facts, commands, and routing live here. The ship workflow and run references live in `<ship-root>/`; other procedures and always-on patterns are provided by the host.

## Bootstrap (every session)

```
1. Read this file — repo map + commands + learned facts
2. Read `<ship-root>/README.md` and `<ship-root>/commands/ship.md` — workflow and routing
3. Before a host-provided skill → read its full procedure (never from memory)
4. Active ship run? -> read state.json -> prd_path and relevant unit evidence
5. Missing repo fact? → discover (glob/grep/run), then append to Learned facts
6. Blocked on a user-owned decision → AskQuestion (never A/B/C in prose)
```

## Operating rules

| Rule | Detail |
| ---- | ------ |
| **Read skill first** | Matching `SKILL.md` before invoking a skill |
| **PRD ownership** | PRD writer owns intent; parent owns state and human approval; no separate planning-contract track |
| **Failure learning** | Classify code / PRD gap / environment, record cause and recurrence guard before retry |
| **Scoped edits** | Minimize diff; no whole-repo auto-fix or drive-by refactors. Run focused checks then repo-required affected-package gates |
| **No secrets** | Never commit, log, or paste credentials |
| **Governance** | `/ship` sets risk 0–5; evidence under `.runs/ship/<id>/governance/`; tools are the gate |
| **Commit per unit** | Verified ticket/task → one plain Conventional Commit |
| **Ask before push / PR** | Never push unprompted |
| **AskQuestion** | Every clarification goes through the tool |

## Repo map

<!-- Agent: fill as you discover. Factual rows only — no speculation. -->

| Item | Location | Notes |
| ---- | -------- | ----- |
| Agent entry | `AGENTS.md` | This file |
| Pack entry | `<ship-root>/README.md` | Workflow, indexes, routing |
| Product requirements | `state.prd_path` | Run-local PRD, measurable acceptance and recovery |
| Lint presets | Host tooling | Select tools already supported by the repo |
| Lint commands | `docs/agents/lint.md` | Filled by `/ship init` from installed repository tooling |
| Apps / packages | _TODO_ | |
| Folder blueprint | _TODO_ | Durable repository layout doc |
| OKF index | `knowledge/index.md` | Written by `/ship init`; execute appends concepts |
| Dev command | _TODO_ | e.g. `npm run dev` |
| Check command | _TODO_ | lint + typecheck + test gate |
| Run state | `.runs/ship/<id>/` | `state.json`, `prd.md`, reviews, validation and release evidence |
| Base branch | _TODO_ | default pack: trunk-based on `main`, the only long-lived branch; branches live about a day |
| Feature flags | _TODO_ | Where flags live, owner and removal convention |
| Preview / production | _TODO_ | pack: preview deployment per branch → `main` (production) + Release Please |
| Release lifecycle | `<ship-root>/references/ship/release-lifecycle.md` | trunk-based · branch preview · squash to `main` · Release Please |
| Governance | `<ship-root>/references/ship/init/ci/` | policy, schema, and CI evidence scripts |

## Commands

<!-- Agent: append only commands you have actually run once. -->

| Command | Purpose |
| ------- | ------- |
| _TODO_ | Local dev server |
| _TODO_ | Lint + test gate |
| _TODO_ | Typecheck |

## Learned facts

<!-- Append-only. One durable fact per bullet. Edit or delete when a fact goes stale. -->

- `YYYY-MM-DD` — **topic** — fact (path or command if applicable)

**Belongs here:** package boundaries, non-obvious env var names, "X is canonical over Y", gotchas that cost a session.

**Error patterns** (blocked/recurred fails from the `/ship` **retro**): prefer `docs/agents/error-patterns.md` when that dir exists; otherwise append here. One line: symptom → cause → guard.

**Edge cases** (`/ship` Phase 10 ledger): `docs/agents/edge-cases.md` when that dir exists. Merge by `id`. Do not remint `ticketed` / `covered`. Leftover `uncovered` needs human-approved follow-up; required acceptance gaps block closure.

**Does not belong:** task status (state/tracker), transferable patterns (a rule), multi-step procedures (a skill), one-off typos.

## Self-maintenance

| You discovered… | Write to… |
| --------------- | --------- |
| Package path, entrypoint, script | **Repo map** / **Commands** |
| Non-obvious gotcha, canonical choice | **Learned facts** |
| Blocked/recurred fail this `/ship` | `docs/agents/error-patterns.md` via **retro** (skip if clean) |
| Domain term or hard-to-reverse decision | `GLOSSARY.md` / `docs/adr/` during `/ship` clarify and plan |
| Uncovered edge after `/ship` verify | `docs/agents/edge-cases.md` then human-approved follow-up (skip if none) |
| Repeatable multi-step procedure | Host procedure library |
| Wrong or stale fact | Edit/delete the bullet |

Discover before inventing: read `README`, manifest files, task runner config, then glob the workspace — never guess a path into this file. Mention `AGENTS.md updated: <what>` in your summary when you change it.
