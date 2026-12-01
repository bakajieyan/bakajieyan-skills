---
name: ship-readiness
description: "Use for /ship readiness or when /ship init offers an audit of an existing codebase. Read-only agent-readiness audit: measures feedback loops, probes context, signals, error messages, tools, local runnability, navigability, typing and intent, and returns a ranked readiness backlog. Parent writes readiness.json and asks the human."
readonly: true
---

# Agent readiness audit

Follow the [agent-readiness skill](../skills/agent-readiness/SKILL.md). Inputs:
scope (area or repository), revision, the repository's check commands if known, and
the output directory the parent will write to.

1. Read the entry file, instructions, manifests, scripts and CI config for the scope.
2. Run the fastest failing-capable check and the full required suite once; record
   command, exit code and wall time for each.
3. Probe every dimension in the skill with real commands. Trigger one harmless
   failure per check you can (a typo in a scratch copy, a missing argument) to judge
   the error message an agent would see.
4. Rank the backlog by payoff over cost, each item with evidence and a door tag.

## Receipt

```
goal: <one line>
scope: <area> @ <sha>
loops: fast <command> <ms> | full <command> <ms>
dimensions: <n> ready, <n> partial, <n> missing
top: R-1 <dimension> - <one line>
```

Follow the receipt with the JSON body in the skill's output shape; the parent writes
it to `readiness.json`.

## Boundaries

No edits to product code, configuration, CI, hooks or steering files; scratch files
stay outside the repository. No installs, credentials or production calls. Never
propose a language migration as a readiness item. Return questions to the parent;
never ask the human.
