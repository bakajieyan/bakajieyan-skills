<a id="readme-top"></a>

<div align="center">

<img src="assets/banner.svg" alt="bakajieyan skills" width="100%" />

<h3>A repository of agent skills and knowledge</h3>

<p>
Host-independent skills, specialist agents and phase-scoped knowledge that take
work from a fuzzy idea to an observed release, with evidence at every step.
</p>

[![Release Please](https://github.com/bakajieyan/bakajieyan-skills/actions/workflows/release-please.yml/badge.svg)](https://github.com/bakajieyan/bakajieyan-skills/actions/workflows/release-please.yml)
[![Latest release](https://img.shields.io/github/v/release/bakajieyan/bakajieyan-skills?include_prereleases&sort=semver&color=818cf8)](https://github.com/bakajieyan/bakajieyan-skills/releases)
[![Node](https://img.shields.io/badge/node-%3E%3D22-38bdf8?logo=nodedotjs&logoColor=white)](package.json)
[![Conventional Commits](https://img.shields.io/badge/commits-conventional-e879f9?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)

<br />

![Skills](https://img.shields.io/badge/skills-3-0b1020?style=for-the-badge)
![Agents](https://img.shields.io/badge/agents-19-1e1b4b?style=for-the-badge)
![Patterns](https://img.shields.io/badge/verified%20patterns-7-312e81?style=for-the-badge)

<p>
<a href="#quick-start"><strong>Quick start</strong></a> ·
<a href="commands/ship.md"><strong>The /ship command</strong></a> ·
<a href="#skills"><strong>Skills</strong></a> ·
<a href="#knowledge"><strong>Knowledge</strong></a> ·
<a href="https://github.com/bakajieyan/bakajieyan-skills/issues"><strong>Report an issue</strong></a>
</p>

</div>

<details>
<summary><strong>Table of contents</strong></summary>

- [About](#about)
- [How work flows](#how-work-flows)
- [Quick start](#quick-start)
- [Commands](#commands)
- [Skills](#skills)
- [Agents](#agents)
- [Knowledge](#knowledge)
- [Capabilities](#capabilities)
- [Context budget](#context-budget)
- [Validate](#validate)
- [Release](#release)
- [Contributing](#contributing)

</details>

## About

**bakajieyan skills** is the canonical, host-independent source for the `/ship`
delivery workflow and the skills and knowledge behind it. It has no required
sibling packs, external skills or hard-coded model IDs: any agent host that can
expose a command and enforce tool permissions can run it.

- **One product document.** A single PRD per run, not a second SPEC or contract
  workflow. Short work gets a short PRD; production hotfixes keep review,
  targeted checks and recovery.
- **Evidence over claims.** Completion needs an independent verdict, recorded
  receipts and revision-bound check results, not a green local test.
- **Adaptive rigor.** Critical behavior gets a verification level: standard runs
  skip modeling, advanced runs add a structured model and invariant tests, formal
  runs add TLA+ or Alloy checks and mutation testing.
- **Knowledge on demand.** Guides are split by phase so an agent only loads what
  the current step needs.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## How work flows

Phases 0-11 are grouped into seven factory stages:

```mermaid
flowchart LR
    A["Intake and<br/>classification"] --> B["Requirements<br/>clarify, approved PRD"]
    B --> C["Architecture and<br/>domain modeling<br/>plan, slice"]
    C --> D["Specification and<br/>verification<br/>model, check"]
    D --> E["Implementation<br/>tracer-bullet units"]
    E --> F["Quality assurance<br/>review, verify"]
    F --> G["Release and<br/>operations<br/>authorized release, observe"]
```

API, event and schema compatibility checks are intentionally retained at every
stage. Push, merge, promotion and production deployment always need explicit
human approval.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Quick start

**Prerequisites:** Node.js 22 or newer, and an agent host that can register a
command and enforce tool permissions.

1. Vendor the bundle into the repository you want to ship from, as `ship/`:

   ```sh
   git clone https://github.com/bakajieyan/bakajieyan-skills.git ship
   ```

2. Restore the locked tooling and validate the bundle:

   ```sh
   cd ship
   npm ci
   npm test
   npm run check
   cd ..
   node ship/hooks/should_continue.mjs --self-check
   ```

3. Wire your host adapter to expose [`commands/ship.md`](commands/ship.md) and
   pass repository, tool and permission constraints. Prompts are not
   automatically registered agents, and `readonly` is intent metadata: the
   adapter must enforce actual tool permissions. See the
   [upgrade guide](references/ship/upgrade.md) for adapters and old-run migration.

4. Start a run:

   ```text
   /ship <issue or idea>
   ```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Commands

| Command | What it does |
| ------- | ------------ |
| `/ship <issue or idea>` | Classify risk and scope, create a run, get PRD approval |
| `/ship hotfix <issue>` | Bounded expedited path for production fixes |
| `/ship ops <incident>` | Bounded expedited path for incidents |
| `/ship init` | Preserve existing files and establish approved repository rails |
| `/ship resume <run-id>` | Read state and receipts, continue without discarding work |
| `/ship wayfinder <idea>` | Chart a decision map for an effort too big for one session |
| `/ship triage` | Turn incoming issues and external PRs into agent-ready briefs |
| `/ship readiness [area]` | Audit how well the repository feeds agents; gaps become tickets |
| `/ship prune` | Propose deleting stale, duplicated or default-behavior steering context |

The [command](commands/ship.md) owns procedure and the [workflow rule](rules/ship.mdc)
owns constraints.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Skills

| Skill | Use it for |
| ----- | ---------- |
| [`ship-init`](skills/ship-init/SKILL.md) | Fresh-repository setup: a repository floor plus human-approved tooling, tracker and release rails, without overwriting existing files |
| [`formal-verification`](skills/formal-verification/SKILL.md) | Picking a verification level, writing a structured model, checking it with TLA+ or Alloy, triaging counterexamples and mutation-testing the spec |
| [`agent-readiness`](skills/agent-readiness/SKILL.md) | Auditing how well a brownfield repository feeds agents and returning a ranked readiness backlog |

<details>
<summary><strong>Verified pattern library</strong> (7 checked models)</summary>

<br />

Reusable, already-checked models live in
[`skills/formal-verification/patterns/`](skills/formal-verification/patterns/README.md):

| Pattern | Model |
| ------- | ----- |
| [Deploy and rollback](skills/formal-verification/patterns/deploy-rollback/README.md) | TLA+ |
| [Expand and contract migration](skills/formal-verification/patterns/expand-contract/README.md) | TLA+ |
| [Idempotency](skills/formal-verification/patterns/idempotency/README.md) | TLA+ |
| [Lease ownership](skills/formal-verification/patterns/lease/README.md) | TLA+ |
| [Payment](skills/formal-verification/patterns/payment/README.md) | TLA+ |
| [Retry](skills/formal-verification/patterns/retry/README.md) | TLA+ |
| [Tenant isolation](skills/formal-verification/patterns/tenant-isolation/README.md) | Alloy |

TLA+ and Alloy models are checked by agents, not by `npm test`: each model's
README gives the command, the mutants that must fail and the last recorded result.

</details>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Agents

Bounded specialist prompts in [`agents/`](agents/). Use one only when separate
accountability, fresh context or independent validation helps; small continuous
work stays with the parent.

<details>
<summary><strong>Intake and requirements</strong></summary>

<br />

| Agent | Role |
| ----- | ---- |
| [`ship-setup`](agents/ship-setup.md) | Resolve intake evidence and create a scoped branch without discarding work |
| [`ship-teach`](agents/ship-teach.md) | Onboard on an unfamiliar codebase and write the onboarding doc |
| [`ship-grill`](agents/ship-grill.md) | Map a fuzzy goal's design tree and draft the next round of decisions |
| [`ship-prototype`](agents/ship-prototype.md) | Visual prototype as ASCII and HTML for UI spikes |
| [`ship-prd`](agents/ship-prd.md) | Draft or amend the run-local PRD |
| [`ship-prd-review`](agents/ship-prd-review.md) | Independent, evidence-backed PRD critique ending in GO or NO-GO |

</details>

<details>
<summary><strong>Planning and modeling</strong></summary>

<br />

| Agent | Role |
| ----- | ---- |
| [`ship-slice`](agents/ship-slice.md) | Propose vertical delivery units with acceptance and dependencies |
| [`ship-model`](agents/ship-model.md) | Write the behavior model and TLA+ or Alloy specs, run checks and mutants |
| [`ship-model-review`](agents/ship-model-review.md) | Independent audit of the model and its evidence, ending in GO or NO-GO |

</details>

<details>
<summary><strong>Build and review</strong></summary>

<br />

| Agent | Role |
| ----- | ---- |
| [`ship-execute`](agents/ship-execute.md) | Implement one planned unit, verify it, record evidence and commit |
| [`ship-review`](agents/ship-review.md) | One review axis: standards, or spec and blast radius; read-only |
| [`ship-trust`](agents/ship-trust.md) | Advisory privacy, compliance, vendor and supply-chain review |
| [`ship-ops`](agents/ship-ops.md) | SLO, runbook, disaster recovery, incident and status-page review |

</details>

<details>
<summary><strong>Verify, release and learn</strong></summary>

<br />

| Agent | Role |
| ----- | ---- |
| [`ship-verify`](agents/ship-verify.md) | Verify the integrated branch against PRD acceptance and write QA evidence |
| [`ship-docs`](agents/ship-docs.md) | Update user-facing docs for implemented behavior only |
| [`ship-edge-cases`](agents/ship-edge-cases.md) | Merge the run's edge-case matrix into the repository's knowledge |
| [`ship-pr`](agents/ship-pr.md) | Open a PR only after human authorization |
| [`ship-retro`](agents/ship-retro.md) | Turn run friction into ranked environment improvements; also runs prune |
| [`ship-readiness`](agents/ship-readiness.md) | Read-only agent-readiness audit with a ranked backlog |

</details>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Knowledge

Phase-scoped guides in [`references/ship/`](references/ship/). The parent agent
reads a guide only when its phase starts; workers get paths and acceptance IDs,
not copied documents.

| Area | Guides |
| ---- | ------ |
| Product | [PRD](references/ship/prd.md) · [principles](references/ship/principles.md) · [work types](references/ship/work-types.md) · [on-ramps](references/ship/on-ramps.md) · [human steps](references/ship/human-steps.md) |
| Execution | [execute](references/ship/execute.md) · [worker kickoff](references/ship/worker.md) · [agent types](references/ship/agent-types.md) · [artifacts](references/ship/artifacts.md) |
| Quality | [validation](references/ship/validation.md) · [CI](references/ship/ci.md) · [engineering checklist](references/ship/engineering-checklist.md) · [operations checklist](references/ship/operations-checklist.md) |
| Release | [landing](references/ship/landing.md) · [close](references/ship/close.md) · [release lifecycle](references/ship/release-lifecycle.md) |
| Continuity | [continuity](references/ship/continuity.md) · [upgrade](references/ship/upgrade.md) · [knowledge writing](references/ship/okf-write.md) |
| Control state | [state schema](references/ship/state.schema.json) · [state example](references/ship/state.example.json) · [tests schema](references/ship/tests.schema.json) · [verification schema](references/ship/verification.schema.json) |
| Formal | [TLA+ model of this workflow](references/ship/formal/README.md) |
| Templates | [repository init templates](references/ship/init/README.md) |

<details>
<summary><strong>Repository layout</strong></summary>

<br />

```text
.
├── agents/        Bounded specialist prompts
├── commands/      The /ship delivery router and phase procedure
├── hooks/         Run-state routing and hook helpers
├── references/
│   └── ship/      Phase-scoped guides, schemas, init templates, formal model
├── rules/         Workflow constraints
├── scripts/       Schema/YAML validation, executable CI, regression tests
└── skills/        ship-init, formal-verification, agent-readiness
```

</details>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Capabilities

| Capability | How it works |
| ---------- | ------------ |
| **Decisions** | One bulk question form per decision wave; testable forks settled by probe or throwaway prototype; one-way and two-way doors set the pace ([principles](references/ship/principles.md)) |
| **Verification** | Completion needs an independent `PASS` or `PASS+NOTES` verdict in `tests.json`; advanced and formal runs need `verification/report.json` with an independent model audit ([formal-verification](skills/formal-verification/SKILL.md), [workflow model](references/ship/formal/README.md)) |
| **Review** | Two parallel read-only seats, Standards and Spec, reported side by side; findings block only with a re-run repro or a cited rule ([ship-review](agents/ship-review.md)) |
| **Execution** | Tracer-bullet units with explicit dependencies, leases and resume; optional approved worktree pool ([execute](references/ship/execute.md)) |
| **Continuity and flow** | Decision trail, pause and pickup, parallel runs and flow metrics ([continuity](references/ship/continuity.md)) |
| **Environment feedback** | The [retro](agents/ship-retro.md) turns friction into ranked environment proposals; [readiness](skills/agent-readiness/SKILL.md) audits how well the repository feeds agents |

`ACTIVE` is authoritative: a malformed or missing selected state fails and never
selects another run. Without a pointer, hook discovery returns no run; resume
explicitly. Host-specific discovery adapters are optional and live outside this
bundle.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Context budget

The command is the only file loaded on every `/ship` turn. It links phase-scoped
guides, such as the [execute procedure](references/ship/execute.md) and the
[engineering checklist](references/ship/engineering-checklist.md), that the
parent reads only when that phase starts.

> [!IMPORTANT]
> `npm run check` fails any Markdown file over 24,000 characters (about 6,000
> tokens). Split by phase rather than raising the limit.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Validate

From the bundle directory:

```sh
npm ci
npm test        # regression tests for hooks and scripts
npm run check   # structural checker
```

The structural checker also works by absolute path from any directory. It checks
JSON Schema with Ajv, standalone YAML and frontmatter, state semantics, required
prompt metadata, local links and imports, host and model coupling, named outside
sources and Markdown size.

> [!NOTE]
> These are bundle checks, not proof of product CI, independent review or a live
> deployment.

The detailed [engineering](references/ship/engineering-checklist.md) and
[operations](references/ship/operations-checklist.md) checklists keep the runtime,
migration, UI, security, CI, incident and handoff requirements. Select the rows
that apply to each run and document justified exclusions instead of silently
skipping them. Follow the [CI guide](references/ship/ci.md) to configure real
commands and revision-bound policy and verification evidence.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Release

Versions start at `0.0.0` and are cut by [Release Please](https://github.com/googleapis/release-please)
from Conventional Commits on `main`:

| Commit | Version bump |
| ------ | ------------ |
| `fix:` | patch |
| `feat:` | minor |
| `feat!:` or `BREAKING CHANGE:` | minor while pre-1.0, then major |

Config lives in `release-please-config.json` and `.release-please-manifest.json`;
the workflow is `.github/workflows/release-please.yml`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Contributing

1. Create a branch: `git checkout -b feat/<short-name>`.
2. Keep commits small and use [Conventional Commits](https://www.conventionalcommits.org)
   so Release Please can version them.
3. Run `npm test` and `npm run check` before opening a pull request.
4. Open a pull request against `main`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<div align="center">
<sub>Built by <a href="https://github.com/bakajieyan">bakajieyan</a></sub>
</div>
