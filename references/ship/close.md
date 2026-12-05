# Definition of done and release (Phases 9-11)

The parent reads this before Phase 10 verify and again before release and close.

Trace reason -> PRD acceptance -> invariant (advanced/formal) -> unit/change -> test -> review -> independent verdict -> build/release evidence. Advanced/formal completion also needs `verification/report.json` with an independent GO audit, passing checks, resolved counterexamples, invariant tests passed on the integrated tree and, for formal, detected mutants; `scripts/ci.mjs validate` enforces it. A passing model is evidence about the model, not proof of the code. Run affected-package lint, types, unit/integration tests and reproducible build; add API compatibility, migrations, authz/isolation, E2E and security scans when the surface requires them. Use the repository's existing required CI gates, never weaken them to pass. Missing checks or manual-only evidence are explicit gaps, not green. Green CI and an approving bot review are not a verdict; only a non-author driving the change as a user would produces one.

Parent verifies selected checklist rows and inspectable artifacts, not just another
agent's assertion. Database work needs a separate migration review; auth/payment/
sensitive-data/trust-boundary changes need independent security review; production
changes need release/recovery review. Map these to installed expert roles when
substantial, otherwise arrange the appropriate human/domain review. Trust-program
advisory findings are not a substitute for code-security review.

Update public docs for implemented behavior before final verification. Record uncovered edge cases with a human-approved follow-up or block if they violate required acceptance. Verified blocking review findings and fix receipts name a `context_gap`: what the author's context lacked. Run the [retro](../../agents/ship-retro.md) only when the run hit friction or recorded a context gap: it proposes environment changes for the close-out form (mechanical mistakes become a lint rule, hook or CI check; judgement calls go to coding standards; instructions repeated across briefs move into steering files or checks; an area that keeps costing loops gets a [readiness](on-ramps.md#readiness) audit) and persists error patterns only for blocked/recurrent failures. Accepted proposals become follow-up tickets or an authorized unit. Never dump a session or secrets into knowledge.

After human push/PR approval, [ship-pr](../../agents/ship-pr.md) opens the PR in the [landing shape](landing.md#pull-request-shape) with required CI/independent review. A requested babysit drives it to merge-ready and never merges. Merge, promotion and production deployment need their own authorization; an authorized stack lands only its contiguous verified run, bottom-up, with each verdict's patch still matching ([landing](landing.md#landing)). Follow the [release lifecycle](release-lifecycle.md): immutable build, preview evidence from the branch, progressive rollout where supported, smoke/metrics/logs/alerts, rollback or roll-forward and observation owner.
Hotfixes retain these safeguards; open branches rebase onto the fixed `main`, and a repository that keeps other long-lived branches reconciles into them after landing.

Before close, audit the decision trail against what happened and have a reviewer from a different model vendor than the authors flag weak evidence or skipped verification ([trail audit](continuity.md#decision-trail)).

Run `node <ship-root>/scripts/flow.mjs <run_dir>` and close with the goal, revision, changed behavior, the principles that shaped decisions, commands/results, the verdict and its verifier, review status, the [flow numbers](continuity.md#flow-metrics), known gaps, release state (`not-requested`, `pending`, `released`, or `rolled-back`) and recovery/follow-up ownership, ending with the `Attention` section. Label each claim measured, inferred or guess. Never equate local tests, a PR, or a release tag with production success.
