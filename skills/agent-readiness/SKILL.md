---
name: agent-readiness
description: "Use for /ship readiness, or when /ship init or a retro shows agents repeatedly failing in a repository area. Audits how well a brownfield repository feeds agents (context, feedback signals, error messages, tools, navigability, typing, local runnability, intent) and returns a ranked readiness backlog for human approval."
---

# Agent readiness audit

Agents go fast only where the repository gives them context and fast, honest
signals. Teams that skip this investment and push work through agents anyway see a
small gain; teams that slow down first see a large one. This audit finds the
investment. It does not make it: accepted items become tickets for normal `/ship`
runs. Owner: [ship-readiness](../../agents/ship-readiness.md), dispatched by the
parent from the [readiness on-ramp](../../references/ship/on-ramps.md#readiness) or
from [ship-init](../ship-init/SKILL.md).

## When

- `/ship readiness [area]`: a brownfield repository, or one area of it, before
  routing a backlog through agents.
- `/ship init` on an existing codebase, offered in the init form.
- A retro shows the same area costing agent loops run after run.

Not for a greenfield repository with no code (init covers its floor) or for one
missing check (the retro proposes it).

## Steps

1. **Scope.** Take the area the parent names, or the whole repository. Read the
   agent entry file, repository instructions, manifests, scripts and CI config.
   Discover; never assume a stack.
2. **Measure the loops.** Run the fastest check that can fail on the area (a single
   unit test file, a typecheck of one package) and the full required suite once.
   Record each command, exit code and wall time. A loop slower than a few seconds
   for one file is a finding; so is a check that only runs in CI or in the cloud.
3. **Probe each dimension** below. Every verdict cites a command with its output or
   a `path:line`; anything else is labelled `inferred`.
4. **Rank the backlog.** One item per concrete gap: dimension, problem, evidence,
   proposed change, cost (S/M/L), expected payoff (which agent failure it removes and
   how often that failure happens), and `door` (`one-way` or `two-way`). Order by
   payoff over cost. Cheap mechanical checks and missing local loops usually lead.
5. **Return** the dimensions and backlog. The parent writes `readiness.json`, asks
   the human in one bulk form which items to accept, and turns accepted items into
   tickets.

## Dimensions

| Dimension | Ready when | Typical findings |
| --------- | ---------- | ---------------- |
| Agent context | A small entry file of navigation pointers; glossary and ADRs for domain terms; skills or standards for judgement calls | Missing entry file; a large entry file of rules a check should enforce; stale paths (run the [prune on-ramp](../../references/ship/on-ramps.md#prune)) |
| Feedback signals | Lint, typecheck, unit and integration tests run locally per file or package; performance and security checks exist where the surface needs them; pre-commit and CI run the same commands | A missing tier; a check wired in CI only; a check that is silently broken or skipped |
| Error messages | A failing check or app error names the file, the cause and usually the fix | Bare stack traces; swallowed errors; "something went wrong" with no context; logs the agent cannot reach |
| Tools and information access | Agents can read dev server logs, a test database, a browser for UI, and a read-only path to the third-party systems the code talks to | Facts only reachable in a dashboard or someone's head; a missing CLI or MCP server for a system the agent must inspect |
| Local runnability | One documented command runs the app and the tests offline, with deterministic fakes or mock services for external dependencies | Tests that need cloud services, shared staging or live credentials; nondeterministic seeds or clocks |
| Navigability | Module boundaries match the folder map; files small enough to read whole; dependencies visible in imports | Invisible coupling (string-keyed registries, reflection); huge files; generated and hand-written code mixed |
| Typing and compiler | Strict compiler or type-checker settings for the languages in use; external data parsed at the boundary | Loose or absent type checking; `any`-style escapes on hot paths; untyped language with no checker configured |
| Intent | Issues and PRDs carry measurable, Given/When/Then-style acceptance criteria | Tickets that are one-line wishes; acceptance only in chat history |

Typing findings propose stricter settings or a checker for the existing language.
A language migration is never a readiness item: it is noted as a possible separate
`/ship` run that needs its own human approval.

## Output shape

```json
{
  "scope": "<area or repository>",
  "revision": "<sha>",
  "loops": [{ "kind": "fast|full", "command": "...", "exit_code": 0, "duration_ms": 0 }],
  "dimensions": [{ "name": "feedback-signals", "verdict": "ready|partial|missing|n/a", "evidence": ["<command or path:line>"] }],
  "backlog": [{
    "id": "R-1", "dimension": "local-runnability", "problem": "...", "evidence": "...",
    "proposal": "...", "cost": "S|M|L", "payoff": "...", "door": "two-way"
  }]
}
```

## Boundaries

- Read-only on product code, configuration, CI and steering files. Probes and
  scratch scripts live outside the repository or in the run directory.
- No installs, credential use, network calls to production, or tracker writes.
- The backlog is a proposal. Accepted items become tickets; nothing is applied in
  the audit.
- Readiness work lowers throughput for a while before it raises it; say so in the
  summary so nobody reads the dip as failure.
