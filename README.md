<a id="readme-top"></a>

<div align="center">

<img src="assets/banner.svg" alt="bakajieyan skills" width="100%" />

<h3><code>// A REPOSITORY OF AGENT SKILLS AND KNOWLEDGE</code></h3>

<p>
Host-independent skills, specialist agents and phase-scoped knowledge that take
work from a fuzzy idea to an observed release, with evidence at every step.
</p>

[![Release Please](https://img.shields.io/github/actions/workflow/status/bakajieyan/bakajieyan-skills/release-please.yml?branch=main&label=RELEASE-PLEASE&style=flat-square&labelColor=000000&color=111111)](https://github.com/bakajieyan/bakajieyan-skills/actions/workflows/release-please.yml)
[![Latest release](https://img.shields.io/github/v/release/bakajieyan/bakajieyan-skills?include_prereleases&sort=semver&label=RELEASE&style=flat-square&labelColor=000000&color=111111)](https://github.com/bakajieyan/bakajieyan-skills/releases)
[![Node](https://img.shields.io/badge/NODE-%3E%3D22-111111?style=flat-square&labelColor=000000&logo=nodedotjs&logoColor=white)](package.json)
[![Conventional Commits](https://img.shields.io/badge/COMMITS-CONVENTIONAL-111111?style=flat-square&labelColor=000000&logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)

<br />

![Skills](https://img.shields.io/badge/SKILLS-07-f2f2f2?style=for-the-badge&labelColor=000000)
![Agents](https://img.shields.io/badge/AGENTS-19-f2f2f2?style=for-the-badge&labelColor=000000)
![Patterns](https://img.shields.io/badge/PATTERNS-07-f2f2f2?style=for-the-badge&labelColor=000000)

<p>
<a href="#03--quick-start"><code>[ QUICK START ]</code></a>
<a href="commands/ship.md"><code>[ /SHIP ]</code></a>
<a href="#05--skills"><code>[ SKILLS ]</code></a>
<a href="#07--knowledge"><code>[ KNOWLEDGE ]</code></a>
<a href="https://github.com/bakajieyan/bakajieyan-skills/issues"><code>[ ISSUES ]</code></a>
</p>

</div>

<details>
<summary><code>TABLE OF CONTENTS</code></summary>

- [`01 // ABOUT`](#01--about)
- [`02 // HOW WORK FLOWS`](#02--how-work-flows)
- [`03 // QUICK START`](#03--quick-start)
- [`04 // COMMANDS`](#04--commands)
- [`05 // SKILLS`](#05--skills)
- [`06 // AGENTS`](#06--agents)
- [`07 // KNOWLEDGE`](#07--knowledge)
- [`08 // CAPABILITIES`](#08--capabilities)
- [`09 // CONTEXT BUDGET`](#09--context-budget)
- [`10 // VALIDATE`](#10--validate)
- [`11 // RELEASE`](#11--release)
- [`12 // CONTRIBUTING`](#12--contributing)

</details>

## `01 // ABOUT`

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

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `02 // HOW WORK FLOWS`

Phases 0-11 are grouped into seven factory stages:

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'ui-monospace, SFMono-Regular, Consolas, monospace', 'primaryColor': '#111111', 'primaryTextColor': '#f2f2f2', 'primaryBorderColor': '#f2f2f2', 'lineColor': '#888888'}}}%%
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

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `03 // QUICK START`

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

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `04 // COMMANDS`

| Command | What it does |
| ------- | ------------ |
| `/ship <issue or idea>` | Classify risk and scope, create a run, get PRD approval |
| `/ship hotfix <issue>` | Bounded expedited path for production fixes |
| `/ship ops <incident>` | Bounded expedited path for incidents |
| `/ship init` | Preserve existing files and establish approved repository rails |
| `/ship resume <run-id>` | Read state and receipts, continue without discarding work |
| `/ship wayfinder <idea>` | Chart a decision map for an effort too big for one session |
| `/ship triage` | Turn incoming issues and external PRs into agent-ready briefs |
| `/ship triage duplicates` | Group the open backlog by meaning, keep one issue per duplicate group and close the rest with links, after one approval form |
| `/ship readiness [area]` | Audit how well the repository feeds agents; gaps become tickets |
| `/ship prune` | Propose deleting stale, duplicated or default-behavior steering context |

The [command](commands/ship.md) owns procedure and the [workflow rule](rules/ship.mdc)
owns constraints. Product-design constraints live beside it:
[loops](rules/product-loops.mdc), [onboarding](rules/product-onboarding.mdc),
[offer](rules/product-offer.mdc), and [shape](rules/product-shape.mdc). They apply
when the work is a product flow, not on every `/ship` turn.

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `05 // SKILLS`

| Skill | Use it for |
| ----- | ---------- |
| [`ship-init`](skills/ship-init/SKILL.md) | Fresh-repository setup: a repository floor plus human-approved tooling, tracker and release rails, without overwriting existing files |
| [`formal-verification`](skills/formal-verification/SKILL.md) | Picking a verification level, writing a structured model, checking it with TLA+ or Alloy, triaging counterexamples and mutation-testing the spec |
| [`agent-readiness`](skills/agent-readiness/SKILL.md) | Auditing how well a brownfield repository feeds agents and returning a ranked readiness backlog |
| [`product-loops`](skills/product-loops/SKILL.md) | Retention loops: a real behavior, a winnable cohort, completion, competence, a routine cue, and forgiveness after a miss |
| [`product-first-session`](skills/product-first-session/SKILL.md) | First-run and activation: shortest path to value, earned personalization, and the three commit doubts |
| [`product-offer`](skills/product-offer/SKILL.md) | Paywalls and upgrades: structure before price, one decision, and fingerprint moments |
| [`product-shape`](skills/product-shape/SKILL.md) | Screens and redesigns: strategy then flows then look, checkable AI answers, and daily jobs kept intact |

<details>
<summary><code>VERIFIED PATTERN LIBRARY</code> <code>[7]</code></summary>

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

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `06 // AGENTS`

Bounded specialist prompts in [`agents/`](agents/). Use one only when separate
accountability, fresh context or independent validation helps; small continuous
work stays with the parent.

<details>
<summary><code>INTAKE AND REQUIREMENTS</code></summary>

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
<summary><code>PLANNING AND MODELING</code></summary>

<br />

| Agent | Role |
| ----- | ---- |
| [`ship-slice`](agents/ship-slice.md) | Propose vertical delivery units with acceptance and dependencies |
| [`ship-model`](agents/ship-model.md) | Write the behavior model and TLA+ or Alloy specs, run checks and mutants |
| [`ship-model-review`](agents/ship-model-review.md) | Independent audit of the model and its evidence, ending in GO or NO-GO |

</details>

<details>
<summary><code>BUILD AND REVIEW</code></summary>

<br />

| Agent | Role |
| ----- | ---- |
| [`ship-execute`](agents/ship-execute.md) | Implement one planned unit, verify it, record evidence and commit |
| [`ship-review`](agents/ship-review.md) | One review axis: standards, or spec and blast radius; read-only |
| [`ship-trust`](agents/ship-trust.md) | Advisory privacy, compliance, vendor and supply-chain review |
| [`ship-ops`](agents/ship-ops.md) | SLO, runbook, disaster recovery, incident and status-page review |

</details>

<details>
<summary><code>VERIFY, RELEASE AND LEARN</code></summary>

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

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `07 // KNOWLEDGE`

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
<summary><code>REPOSITORY LAYOUT</code></summary>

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
└── skills/        ship-init, formal-verification, agent-readiness, product-*
```

</details>

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `08 // CAPABILITIES`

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

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `09 // CONTEXT BUDGET`

The command is the only file loaded on every `/ship` turn. It links phase-scoped
guides, such as the [execute procedure](references/ship/execute.md) and the
[engineering checklist](references/ship/engineering-checklist.md), that the
parent reads only when that phase starts.

> [!IMPORTANT]
> `npm run check` fails any Markdown file over 24,000 characters (about 6,000
> tokens). Split by phase rather than raising the limit.

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `10 // VALIDATE`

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

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `11 // RELEASE`

Versions start at `0.0.0` and are cut by [Release Please](https://github.com/googleapis/release-please)
from Conventional Commits on `main`:

| Commit | Version bump |
| ------ | ------------ |
| `fix:`, `perf:`, `revert:`, `docs:`, `refactor:`, `test:`, `build:`, `ci:` | patch, each in its own changelog section |
| `feat:` | minor |
| `feat!:` or `BREAKING CHANGE:` | minor while pre-1.0, then major |
| `chore:`, `style:` | none; hidden from the changelog |

Config lives in `release-please-config.json` and `.release-please-manifest.json`;
the workflow is `.github/workflows/release-please.yml`. Each release also bumps
the version printed in the banner and the footer of this README.

The changelog shows one line per commit, built from the subject line only; commit
bodies never appear. To make entries richer:

- **One change per commit**, with a subject that says what changed for the reader.
- **Reference issues** with `Closes #12` or `Refs #12` in the body; the entry links
  the issue.
- **Several changes in one commit** go as extra Conventional Commit lines at the
  bottom of the message, after the body; each becomes its own entry:

  ```text
  feat(triage): merge duplicate issues across the backlog

  Groups open issues by meaning and closes duplicates after one approval form.

  fix(triage): keep the canonical issue open on re-runs
  docs(readme): list the triage duplicates command
  ```

- **Highlights, behavior changes and upgrade steps** come from commit trailers.
  Add any of these lines in the last paragraph of a commit message, one per line;
  after each Release Please run, `scripts/release-notes.mjs` collects them from
  every commit since the last release and writes them at the top of the release
  PR's changelog entry:

  ```text
  Highlight: **Duplicate triage.** Groups the backlog by meaning and closes duplicates with links.
  Behavior-change: The default base branch is main (was dev).
  Upgrade: Re-merge the permissions preset into each project.
  ```

- **Fix a merged entry** by editing the merged PR's body with a
  `BEGIN_COMMIT_OVERRIDE` ... `END_COMMIT_OVERRIDE` block (squash merges only).

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

## `12 // CONTRIBUTING`

This repository is trunk-based: `main` is the only long-lived branch and stays
releasable.

1. Branch from `main` (`git checkout -b feat/<short-name>`) and land it within
   about a day; split anything bigger.
2. Keep commits small and use [Conventional Commits](https://www.conventionalcommits.org)
   so Release Please can version them.
3. Run `npm test` and `npm run check` before opening a pull request.
4. Open a pull request against `main` and squash merge it with a Conventional
   Commit title. If `main` breaks, fix it forward at once or revert.

<p align="right"><a href="#readme-top"><code>↖ BACK TO TOP</code></a></p>

<div align="center">
<sub><code>\\BAKAJIEYAN ((SKILLS)) // v1.4.0 // BUILT BY <a href="https://github.com/bakajieyan">@BAKAJIEYAN</a></code></sub> <!-- x-release-please-version -->
</div>
