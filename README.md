# Ship Workflow - PRD first

This directory is the canonical, host-independent source for the `/ship` delivery workflow.
It has no required sibling pack files, external skills or hard-coded model IDs.

`intake -> clarify -> approved PRD -> plan -> slice -> model and verify -> implement -> review -> verify -> authorized release -> observe`

Phases 0-11 are grouped into seven factory stages: intake and classification,
requirements, architecture and domain modeling, specification and verification,
implementation, quality assurance, release and operations.

One product requirements document, not a second SPEC/contract workflow. Short work
uses a short PRD; production hotfixes keep review, targeted checks and recovery.
API/event/schema compatibility checks are intentionally retained. Critical behavior
gets an adaptive verification level: standard runs skip modeling; advanced runs add
a structured model, independent audit and invariant tests; formal runs add TLA+ or
Alloy checks, counterexample triage and mutation testing.

| Path | Purpose |
| ---- | ------- |
| `commands/ship.md` | Delivery router and phase procedure |
| `agents/` | Bounded specialist prompts; use only when separate accountability helps |
| `hooks/` | Run-state routing and hook helpers |
| `references/ship/` | Phase-scoped guides (PRD, execute, validation, checklists, landing, release, continuity), state schema/example; `formal/` holds the TLA+ model of this workflow |
| `rules/ship.mdc` | Workflow constraints |
| `skills/ship-init/` | Fresh-repository initialization procedure |
| `skills/formal-verification/` | Verification levels, structured model, TLA+/Alloy guides, mutation, verified pattern library |
| `skills/agent-readiness/` | Audit of how well a repository feeds agents; ranked readiness backlog |
| `scripts/` | Locked schema/YAML validation, executable CI and regression tests |

## Use

- `/ship <issue or idea>`: classify risk and scope, create a run, get PRD approval.
- `/ship hotfix <issue>` or `/ship ops <incident>`: bounded expedited paths.
- `/ship init`: preserve existing files; establish approved repository rails.
- `/ship resume <run-id>`: read state/receipts and continue without discarding work.
- `/ship wayfinder <idea>`: chart a decision map for an effort too big for one session, then hand off.
- `/ship triage`: move incoming issues and external PRs to agent-ready briefs, then hand off.
- `/ship readiness [area]`: audit how well the repository feeds agents; accepted gaps become tickets.
- `/ship prune`: propose deleting stale, duplicated or default-behavior steering context.

The [command](commands/ship.md) owns procedure; the [PRD guide](references/ship/prd.md)
owns product-document shape; [state schema](references/ship/state.schema.json) and
[example](references/ship/state.example.json) describe control state. A host adapter
must expose the command and pass repository/tool/permission constraints. Prompts are
not automatically registered agents, and `readonly` is intent metadata: the adapter
must enforce actual tool permissions. Adapter and old-run migration steps are in the
[upgrade guide](references/ship/upgrade.md).

## Context budget

The command is the only file loaded on every `/ship` turn; it links phase-scoped
guides (for example the [execute procedure](references/ship/execute.md) and the
[engineering checklist](references/ship/engineering-checklist.md)) that the parent
reads only when that phase starts. Workers get paths and acceptance IDs, not copied
documents. `npm run check` fails any Markdown file over 24,000 characters (about
6,000 tokens); split by phase rather than raising the limit.

## Capabilities

- **Decisions:** one bulk question form per decision wave on every path; testable
  forks are settled by probe or throwaway prototype; one-way/two-way doors set the
  pace ([principles](references/ship/principles.md)).
- **Verification:** completion needs an independent `PASS`/`PASS+NOTES` verdict in
  `tests.json`; advanced/formal runs need `verification/report.json` with an
  independent model audit ([formal-verification](skills/formal-verification/SKILL.md),
  [workflow model](references/ship/formal/README.md)).
- **Review:** two parallel read-only seats, Standards and Spec, reported side by side;
  findings block only with a re-run repro or a cited rule ([ship-review](agents/ship-review.md)).
- **Execution:** tracer-bullet units with explicit dependencies, leases and resume;
  optional approved worktree pool ([execute](references/ship/execute.md)).
- **Continuity and flow:** decision trail, pause and pickup, parallel runs and flow
  metrics ([continuity](references/ship/continuity.md)); work-type procedures in
  [work types](references/ship/work-types.md); on-ramps in [on-ramps](references/ship/on-ramps.md).
- **Environment feedback:** the [retro](agents/ship-retro.md) turns friction into
  ranked environment proposals; [readiness](skills/agent-readiness/SKILL.md) audits
  how well the repository feeds agents.

## Validate

Restore the bundle's own locked tooling (Node 22 or newer), then validate from
the consuming repo root:

```text
cd ship
npm ci
npm test
npm run check
cd ..
node ship\hooks\should_continue.mjs --self-check
```

TLA+ and Alloy models are checked by agents, not by `npm test`: each model's README
gives the command, the mutants that must fail and the last recorded result.

The structural checker also works by absolute path from any directory. It checks
JSON Schema with Ajv, standalone YAML/frontmatter with YAML, state semantics,
required prompt metadata, local links/imports, host/model coupling, named outside
sources and Markdown size. These are bundle checks, not proof of product CI,
independent review or a live deployment.

Detailed [engineering](references/ship/engineering-checklist.md) and
[operations](references/ship/operations-checklist.md) checklists retain the small
runtime, migration, UI, security, CI, incident and handoff requirements. Select
applicable rows for each run; document justified exclusions rather than silently
skip them. Follow the [CI guide](references/ship/ci.md) to configure actual commands
and revision-bound policy/verification evidence.

`ACTIVE` is authoritative: a malformed/missing selected state fails, never selects
another run. Without a pointer, hook discovery returns no run; resume explicitly.

Host-specific discovery adapters are optional and live outside this bundle.

## Release

Versions start at `0.0.0` and are cut by Release Please from Conventional
Commits on `main` (`feat:` bumps minor, `fix:` bumps patch; breaking changes bump
minor while pre-1.0). Config lives in `release-please-config.json` and
`.release-please-manifest.json`; the workflow is `.github/workflows/release-please.yml`.
