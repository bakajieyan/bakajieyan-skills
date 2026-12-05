---
name: ship-init
description: "Use for /ship init or confirmed greenfield setup. Preserve existing files; establish a repository floor and human-approved tooling, tracker and release rails."
---

# Initialize through /ship

Parent-led, sequential setup; no product PRD or separate initialization command.
Require the [ship workflow](../../commands/ship.md) to be installed. Presets:
[init files](../../references/ship/init/). Existing repository instructions win.

## Probe and decide

Inventory each floor/rail as present, missing or conflicting. Preserve existing
files and valuable project knowledge; propose scoped diffs rather than overwrite.
No git -> propose `git init`. A product ticket is not an implicit init request.
Presets assume the bundle at `ship/`; when it is installed elsewhere (`.agents/`
or a host folder), rewrite preset paths to the actual root. A bundle that is its
own git clone inside the repository needs a disposition in the form: ignore it,
register it as a submodule, or vendor it.
Use the [upgrade inventory/disposition procedure](../../references/ship/upgrade.md)
and preserve untracked configuration in a recoverable form. Every existing rule/
workflow needs a disposition, not just files chosen for copying.

Batch unresolved values through the host's structured question tool:
stack/package manager, license/holder (MIT, Apache-2.0, private, or other),
CODEOWNERS, tracker/channel, accepted CI/lint/release rails, worktrees when
supported, optional enterprise/tenancy docs, onboarding now/later/skip, and on an
existing codebase an agent-readiness audit now/later/skip.
Do not install tooling or create branches until choices are settled.
Questions remain available after init; no mandatory tracker service.

## Repository floor

Copy/adapt only missing files from the bundled presets:

| Target | Preset / rule |
| ------ | ------------- |
| README, CONTRIBUTING, SECURITY | Corresponding preset; real setup and verified scripts, no empty skeleton |
| LICENSE | User-selected license; MIT preset only if selected; private means all rights reserved |
| `.gitignore`, `.gitattributes`, `.editorconfig` | Corresponding preset; ignore secrets, dependencies and run artifacts |
| `.env.example` | Names/placeholders only; never copy live secrets |
| Root agent entry | [template](../../references/ship/init/agents-root-template.md); integrate existing root agent instruction files instead of a duplicate |
| CODEOWNERS | `.github/CODEOWNERS`; resolve owner placeholder |
| Manifest/lockfile/runtime | Match chosen stack; JS/TS presets only for JS/TS, no invented package manager |
| GitHub issue/PR templates, dependabot | Only for a GitHub remote; adapt ecosystem |
| Knowledge index | [knowledge guide](../../references/ship/okf-write.md); reuse existing root |
| Command permissions | [preset](../../references/ship/init/permissions.json) merged into the host's per-repository permissions file, `<ship-root>` replaced; bookkeeping scripts only |

Language configs/source directories are created only when the chosen stack
requires them. Never invent a second app/architecture tree.
The package skeleton names illustrative JS tools but does not install them.
Resolve real tool versions/configuration, update the manifest, generate the chosen
lockfile and run each accepted script. Remove irrelevant skeleton commands rather
than advertise unavailable executables. Never replace an existing package manifest.

## Accepted rails

- Tracker: document the chosen tracker, labels and human channel in existing
  `docs/agents/issue-tracker.md` (or repo equivalent). Local-only is supported.
- Lint/hooks: discover existing tools; choose one primary linter per language.
  Configure accepted staged hooks and document real commands in repo instructions.
  Host anti-slop/lint procedures are optional; no required sibling skill.
- Branches: document existing policy or approved
  [trunk-based development](../../references/ship/release-lifecycle.md#trunk-based-development-default):
  `main` as the only long-lived branch, branches living about a day with a
  preview deployment each, squash merge, flags for unfinished work, CI on every
  push to `main`. No `dev` or `staging` branch. Trunk-based development needs
  the CI rail; without it, record the gap.
  Create local branches only when approved; do not push automatically.
- CI: adapt [workflow](../../references/ship/init/ci.yml) to the lockfile,
  runtime and actual lint/type/test/build/security/compatibility commands.
  A script-name presence probe is not a passing product test.
  Restore bundle tooling from its own lockfile and configure
  [actual commands and revision-bound policy evidence](../../references/ship/ci.md).
  Worktree provisioning must never copy live `.env` secrets; use explicitly scoped
  nonproduction configuration and frozen dependency restores.
- Release Please: GitHub only, approved stack/release type, bundled workflow,
  config and manifest. Adapt [release notes](release.md) into consuming repo docs;
  fix links for their destination.
- Enterprise/tenancy: write a short index of actual boundaries and evidence,
  not copied compliance claims. Enable isolation only when relevant and approved,
  following [tenancy](tenancy-on.md).
- Onboarding: optional [ship-teach](../../agents/ship-teach.md), not a full course.
- Agent readiness: the floor gives files; readiness checks whether agents get fast,
  honest feedback from them. On an existing codebase, an accepted audit runs the
  [readiness on-ramp](../../references/ship/on-ramps.md#readiness) after the rails
  verify; its accepted items become tickets, not part of init.

## Verify and finish

Check real content/owners, secret ignore rules, stack-valid manifests/config,
lockfile and scripts; GitHub workflow/template syntax; accepted hooks and CI;
one knowledge root; approved release branch/config consistency.
Run the smallest applicable commands and record actual results. Missing checks
or credentials block the corresponding rail, not a success-shaped fallback.

State uses `pipeline_mode: init`, `path: init`, reserved run-local `prd_path`
(no file required), and all delivery-only phases `skip`. Parent writes
verification evidence and final disposition. Init completes on its verified
rails; delivery governance evidence (`governance_pass`) does not apply to it. Ask before committing init; push/
branch protection/deployment require separate authorization.
