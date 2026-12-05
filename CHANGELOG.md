# Changelog

All notable changes to bakajieyan skills, newest first. Versions follow
[Semantic Versioning](https://semver.org) and are cut by Release Please from
Conventional Commits on `main`. Each release opens with its highlights, then any
behavior changes and upgrade steps, then every commit by type. The README's
Release section explains how commit types map to version bumps.

## [1.4.0](https://github.com/bakajieyan/skills/compare/bakajieyan-skills-v1.3.0...bakajieyan-skills-v1.4.0) (2026-12-05)

<!-- release-notes:start -->
**Highlights**

- **Duplicate triage.** `/ship triage duplicates` groups the open backlog by meaning, keeps the most detailed issue and closes the rest with links after one approval form.
- **Complete, readable changelog.** Every commit type now appears, and each release opens with highlights, behavior changes and upgrade steps.
- **Notes from commit trailers.** `Highlight:`, `Behavior-change:` and `Upgrade:` trailers are collected into the release PR's changelog automatically.

**Behavior changes**

- `refactor:`, `test:`, `build:` and `ci:` commits now appear in the changelog and trigger patch releases.

**Upgrading**

- Update the bundle; `/ship triage duplicates` needs no configuration.
<!-- release-notes:end -->

### Features

* **release:** generate changelog highlights from commit trailers ([b06455b](https://github.com/bakajieyan/skills/commit/b06455b2fa8c763824c1af6ae304452cb769bc52))
* **triage:** merge duplicate issues across the backlog ([42b29f3](https://github.com/bakajieyan/skills/commit/42b29f3b463905a16e05b3d5450f55b6dee50153))


### Bug Fixes

* **release:** keep trailer order within a commit ([f4e0a73](https://github.com/bakajieyan/skills/commit/f4e0a73518ec9ea51d08dd10395e8a7cd5198d8d))


### Documentation

* **changelog:** add highlights, behavior changes and upgrade notes ([a1f9309](https://github.com/bakajieyan/skills/commit/a1f93095dd743db7f0e058eb0d24a166b2dd3148))
* **readme:** document release note trailers ([c5038cd](https://github.com/bakajieyan/skills/commit/c5038cd6e86f6dc12955be4cf6bc80a7b574831d))
* **readme:** explain how commits shape changelog entries ([fa3e53f](https://github.com/bakajieyan/skills/commit/fa3e53ff66e000ddbb3548593f6e236143f5560d))


### Continuous Integration

* **release:** list refactor, test, build and ci changes in the changelog ([30c8c75](https://github.com/bakajieyan/skills/commit/30c8c753fb21c6ed36c1b9e573ed09471250ca99))
* **release:** remind release PRs to add highlights ([bc95a32](https://github.com/bakajieyan/skills/commit/bc95a32e2e169a7013f457b8c1dc06436e170cc8))

## [1.3.0](https://github.com/bakajieyan/skills/compare/bakajieyan-skills-v1.2.0...bakajieyan-skills-v1.3.0) (2026-12-05)

**Highlights**

- **Scripted run JSON.** `state.mjs` now covers every `state.json` edit (`set`, `pause`, `resume`), and the new `json.mjs` edits unit receipts, review gates and test evidence. Hand edits and shell redirection broke run files on Windows; these tools validate, write atomically and are safe to retry.
- **Schema checks before writing.** `tests.json`, `verification/report.json` and `governance/*.json` are validated against their schemas on every edit, so a bad verdict or malformed evidence is refused instead of saved.

**Upgrading**

- Update the bundle in each project that installs it.
- Re-merge `references/ship/init/permissions.json` into the project's permissions file so `node <ship-root>/scripts/json.mjs` runs without approval prompts.

### Features

* **json:** script edits to every run JSON file ([91c6d7f](https://github.com/bakajieyan/skills/commit/91c6d7f53763755b204d124fdce4efa1f815c277))
* **state:** script every state.json edit ([c5412f5](https://github.com/bakajieyan/skills/commit/c5412f5052af740e6bb86338b52f2b26cf3a30db))

### Documentation

* **ship:** route run JSON edits through the scripts ([8bfb5c9](https://github.com/bakajieyan/skills/commit/8bfb5c9932cfd8c87f1d91af589cb5496f0d2a87))

### Code Refactoring

* **state:** share the JSON editing helpers ([85c613d](https://github.com/bakajieyan/skills/commit/85c613d5930b058d84f270d05574827a2b90a2e5))

## [1.2.0](https://github.com/bakajieyan/skills/compare/bakajieyan-skills-v1.1.0...bakajieyan-skills-v1.2.0) (2026-12-05)

**Highlights**

- **Trunk-based development.** `main` is the only long-lived branch; each branch lives about a day and gets its own preview deployment instead of shared `dev` and `staging`. Unfinished work ships dark behind flags, and a red `main` stops the line.
- **Runs land continuously.** Multi-unit runs land as stacked unit PRs as each unit is verified, and flow metrics now count landings on `main`.
- **No more risk questions.** The agent classifies risk and explains it in plain words; you are asked only to accept a concrete consequence.
- **Fewer approval prompts.** A permissions preset allowlists the bookkeeping scripts, and the trail takes many rows in one call.

**Behavior changes**

- The default `base_ref` is `main` for every run, hotfixes included (was `dev`).
- `/ship init` presets no longer create `dev` or `staging`, and the CI preset runs on `main` only.
- Slices must be trunk-sized: each unit lands alone on `main` within about a day.
- Release Please now ships `docs:` commits as patch releases in this repository.

**Upgrading**

- Existing repositories keep their documented branch policy; nothing switches automatically.
- To adopt trunk-based development, follow `references/ship/release-lifecycle.md` and refresh the project's `docs/agents/release.md`, `CONTRIBUTING.md`, PR template and CI workflow from the `/ship init` presets.
- Merge `references/ship/init/permissions.json` into the project's permissions file, replacing `<ship-root>` with the install path.

### Features

* **flow:** count landings on main per run ([1daea6c](https://github.com/bakajieyan/skills/commit/1daea6c623996aca5206aa1324e243f25a64f82d))
* **init:** add a command permissions preset for bookkeeping scripts ([f86ab62](https://github.com/bakajieyan/skills/commit/f86ab62c4bf1877465b64521a79f7999102104d6))
* **init:** install trunk-based branch presets ([98db6ef](https://github.com/bakajieyan/skills/commit/98db6ef5a1af921b82d5765d725d4c4ac21baf13))
* **trail:** append batches of rows from a file ([8a864f3](https://github.com/bakajieyan/skills/commit/8a864f32f72371cb7a0d878fb0b68d04eb727fba))

### Documentation

* describe trunk-based contributing ([e77ed79](https://github.com/bakajieyan/skills/commit/e77ed79cfc2f7782aec050a87a5adc29c1cca0cb))
* **lifecycle:** adopt trunk-based development with branch previews ([0ba6e9b](https://github.com/bakajieyan/skills/commit/0ba6e9ba9289f7dcc15e1365fad471db568267c6))
* **ops:** replace staging with branch previews and trunk health ([b6327f2](https://github.com/bakajieyan/skills/commit/b6327f292c05172320c515fcd0db54a55b383dc4))
* **ship:** branch every run from main ([0690003](https://github.com/bakajieyan/skills/commit/0690003cbd496115da11b2c9f39088d1d0de1b97))
* **ship:** call the run branch the delivery branch ([fa01d6f](https://github.com/bakajieyan/skills/commit/fa01d6ff216163d4744242516379f047bfccb787))
* **ship:** classify risk without asking the human ([1b6032c](https://github.com/bakajieyan/skills/commit/1b6032cd70fe25f3519157da7d1715ba3509bc81))
* **ship:** land multi-unit runs as stacked unit PRs ([bd494fc](https://github.com/bakajieyan/skills/commit/bd494fc4292b6afe56144bef4c899417cbcc132e))
* **ship:** run bundle scripts as single literal commands ([4cc6d81](https://github.com/bakajieyan/skills/commit/4cc6d81c55bbd61ca343f7b50aa21853ff7d1699))

### Continuous Integration

* **release:** ship docs-only changes as patch releases ([058bfd5](https://github.com/bakajieyan/skills/commit/058bfd5b8a46a8ffd58cb957ab353c3eb91a6f40))

## [1.1.0](https://github.com/bakajieyan/skills/compare/bakajieyan-skills-v1.0.0...bakajieyan-skills-v1.1.0) (2026-12-05)

**Highlights**

- **Product design skills.** Retention loops, first session, paywall offer and screen shape, each with a matching rule.
- **Fixes from real `/ship` runs.** An audit of recent runs found stray files, duplicated state and broken paths; state and trail writes are now idempotent and bundle paths follow the install location.
- **Shorter clarify.** After round three, forms ask only hard-to-reverse decisions, and review waves pin one revision so fixes never chase stale findings.

**Behavior changes**

- The fallback knowledge root is `knowledge/` (was `Knowledge/`); existing roots are still discovered first.
- `init` runs can complete without delivery governance evidence.

**Upgrading**

- In each project's `AGENTS.md`, replace `ship/` paths with the bundle's real install path (`<ship-root>` in the template).

### Features

* **onboarding:** add first-session skill ([541f138](https://github.com/bakajieyan/skills/commit/541f138e63f0d3b1c6d6202ec95d8a4176a863db))
* **product-loops:** add retention loop skill ([1afb1a0](https://github.com/bakajieyan/skills/commit/1afb1a0a272f6a37e6d2e49fbfc4031138705227))
* **product-offer:** add paywall offer skill ([5e8320c](https://github.com/bakajieyan/skills/commit/5e8320cdae77833332550cd81e38979a3261975b))
* **product-shape:** add screen shape skill ([3c35294](https://github.com/bakajieyan/skills/commit/3c3529453487578b61d564393f16010c865514da))
* **state:** add idempotent run state helper ([cf6aea0](https://github.com/bakajieyan/skills/commit/cf6aea050386fe6ee027708cd5aac781f8834120))

### Bug Fixes

* **init:** complete init runs without delivery governance ([c2fa300](https://github.com/bakajieyan/skills/commit/c2fa300f3ca395780553844cb495074c068b96ee))
* **trail:** skip identical rows from retried commands ([286426c](https://github.com/bakajieyan/skills/commit/286426c1eb820d994675dfd3adf6ca2a56a86a50))

### Performance Improvements

* **ship:** restore validators only when missing ([6e78fe7](https://github.com/bakajieyan/skills/commit/6e78fe726d500cabba29f8b3083e84ecafb9aa4a))

### Documentation

* catalog product design skills ([3713e59](https://github.com/bakajieyan/skills/commit/3713e5913fdcf59659bddc3beca4fadfc0e43137))
* **execute:** register shared values and pass source ranges ([c4c6770](https://github.com/bakajieyan/skills/commit/c4c6770926e447f7332247a6c855ac94e3b58eb5))
* **okf:** default the knowledge root to lowercase ([6842f52](https://github.com/bakajieyan/skills/commit/6842f52777fdec0b051193b34fcd7546251ef76e))
* **ship:** ask only one-way doors after clarify round three ([37110d7](https://github.com/bakajieyan/skills/commit/37110d716ac7da9e37b5ad7bb8dd7c1517a774b9))
* **ship:** fall back to general-purpose workers for missing agents ([b310447](https://github.com/bakajieyan/skills/commit/b310447472d5b5276d21d67beb580b2021c14a35))
* **ship:** pin each review wave to one revision ([638d180](https://github.com/bakajieyan/skills/commit/638d180c85e8635032f3da531a2188fc45797716))
* **ship:** resolve bundle paths from the install root ([df0ad9f](https://github.com/bakajieyan/skills/commit/df0ad9f45ff28e0819520633108e2158890a1cda))
* **worker:** require file-tool writes and ranged reads ([67d0ed8](https://github.com/bakajieyan/skills/commit/67d0ed819d1564113c619d32be842cd32ae7ec0e))

## [1.0.0](https://github.com/bakajieyan/skills/releases/tag/bakajieyan-skills-v1.0.0) (2026-12-01)

**Highlights**

- **`/ship`.** A PRD-first delivery command with its workflow rule and agents, from intake to verified release.
- **Run state you can trust.** Schemas, a continue hook, the structural checker, CI runner, flow metrics and decision trail.
- **Presets and skills.** `/ship init` repository presets, plus the formal-verification and agent-readiness skills.

### Features

* **agents:** add execution, review and verify agents ([7564285](https://github.com/bakajieyan/skills/commit/756428521cab87a6f0901e23efde68f2957b0268))
* **agents:** add intake and requirements agents ([6fe9429](https://github.com/bakajieyan/skills/commit/6fe942970bcd3e60fb0a7da9cc760fff78c0195a))
* **agents:** add modeling and slicing agents ([1f670d2](https://github.com/bakajieyan/skills/commit/1f670d2d408a645a1a21f85bcc668bd2054de773))
* **agents:** add release, ops and retro agents ([9c5b8d8](https://github.com/bakajieyan/skills/commit/9c5b8d8f88c86ecfe8f5368c78d699b7d39b2238))
* **formal:** add TLA+ model of the ship workflow ([cc6a537](https://github.com/bakajieyan/skills/commit/cc6a537e61b1c2d03411c23ee67d50ee0c0719ed))
* **formal-verification:** add verified pattern library ([8a8de0f](https://github.com/bakajieyan/skills/commit/8a8de0f557bbd85029328d9248d8bcd2f6488e6c))
* **hooks:** add run-state validation and continue hook ([d01a070](https://github.com/bakajieyan/skills/commit/d01a0701f755403721d76fa06697580a4dbe1fad))
* **init:** add CI workflow and policy scripts ([3c82d5b](https://github.com/bakajieyan/skills/commit/3c82d5b96c850e87d489883d1f8524f3f7ced042))
* **init:** add release-please templates ([5c6b373](https://github.com/bakajieyan/skills/commit/5c6b373cc97b48d6892f4fb38b3370ba88cb068f))
* **init:** add repository governance templates ([145e7c9](https://github.com/bakajieyan/skills/commit/145e7c9f7c6ed2691614108ecbcac57554866a08))
* **init:** add toolchain and editor templates ([9b3b818](https://github.com/bakajieyan/skills/commit/9b3b818785db40edc3f86d60bba3ee5ddda9a364))
* **scripts:** add decision trail ([d6f0c5b](https://github.com/bakajieyan/skills/commit/d6f0c5baa5085e73cbd6e1675803bf9b81b0ae6d))
* **scripts:** add executable CI runner ([b12820e](https://github.com/bakajieyan/skills/commit/b12820e75310b60a7e4b6d13175debbe5420fad3))
* **scripts:** add flow metrics ([8cca1f0](https://github.com/bakajieyan/skills/commit/8cca1f058af12720d40527deea8d0db9f0acc7b7))
* **scripts:** add standalone structural checker ([eeec924](https://github.com/bakajieyan/skills/commit/eeec9249eab71d1a274807f59084dc9455b669d8))
* **ship:** add /ship command and workflow rule ([6598a31](https://github.com/bakajieyan/skills/commit/6598a312f75b236bb0e1c1189890a21a8a9d79dc))
* **skills:** add agent-readiness skill ([4f59e09](https://github.com/bakajieyan/skills/commit/4f59e094d60a5bd880759f2173c275a7115b91a9))
* **skills:** add formal-verification skill ([ed229df](https://github.com/bakajieyan/skills/commit/ed229df1b1133753405f41a94b65cdb81957630f))
* **skills:** add ship-init skill ([eca6a60](https://github.com/bakajieyan/skills/commit/eca6a600eade1a9b5a37cedfb2b7662c307211f4))
* **state:** add run state, tests and verification schemas ([1108a55](https://github.com/bakajieyan/skills/commit/1108a55c8bec5be67e1ecc89cb116e7860f02ad9))

### Documentation

* add README ([f324890](https://github.com/bakajieyan/skills/commit/f324890c6a5abd8d5c837096539dfa2706405003))
* redesign README with banner, navigation and catalog ([1cd0060](https://github.com/bakajieyan/skills/commit/1cd00600943dcd3f80bf3bf419221d5de1f6a235))
* restyle banner and README in monochrome mono design ([3fb23f6](https://github.com/bakajieyan/skills/commit/3fb23f61a58128b0b30ee3bc12c705018a3423aa))
* **ship:** add continuity, upgrade and OKF write guides ([fa44b97](https://github.com/bakajieyan/skills/commit/fa44b978574aaaa2e36827e95db7fc1e8578fb48))
* **ship:** add execute, worker and artifact guides ([c5b8dc2](https://github.com/bakajieyan/skills/commit/c5b8dc24b983f46042ccb5010d6a9b718aa55bab))
* **ship:** add landing, close and release lifecycle ([32e446c](https://github.com/bakajieyan/skills/commit/32e446c2e4dc29f5ba649baf200c4bcbe3dd8d7a))
* **ship:** add principles, PRD guide and on-ramps ([e6ad498](https://github.com/bakajieyan/skills/commit/e6ad498c19d8db1652ab201244a74ca667a5845e))
* **ship:** add validation, CI and checklists ([bf6fb0e](https://github.com/bakajieyan/skills/commit/bf6fb0e59560df1de1504e2b733d6fc68b745b89))

### Tests

* **hooks:** cover continue hook and ship-run helpers ([527beab](https://github.com/bakajieyan/skills/commit/527beab61f4ccbf28121235ee5d8d65498de2e1b))

### Continuous Integration

* add release-please with initial version 0.0.0 ([8d9d55e](https://github.com/bakajieyan/skills/commit/8d9d55ef74a8cdc0a391184b707205f01a0c9727))
* bump banner and README version on release ([ac36d95](https://github.com/bakajieyan/skills/commit/ac36d95b82300c0307e4b9412a49e3be27a94f3a))
