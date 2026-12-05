# CI, release, incidents and handoff

Apply alongside the [engineering gates](engineering-checklist.md). Parent selects
and records applicability; release/ops owners supply independent evidence.
The [release lifecycle](release-lifecycle.md) defines environment promotion.

## CI and preview

- Trigger on appropriate PR/push scopes. Validate branch/PR metadata and required
  approvals. Give CI the minimum permissions; protect secrets, tokens and artifact
  contents. Do not run untrusted fork code with privileged credentials or use a
  privileged PR-target workflow to install/execute the untrusted head.
- Pin runtime and tool versions, restore only from the committed lockfile with frozen
  installs, and key caches by lockfile/runtime/platform/task inputs. Cache hits never
  waive correctness. Check generated output and affected transitive consumers.
- Fast PR lane: format/lint/types/schema/policy, focused unit/integration tests,
  dependency/secret/static checks and affected builds. Conditional lane: API compatibility,
  migrations, authz/isolation, E2E/accessibility, load/security and full integration
  based on actual changed surfaces and risk. Scheduled deeper checks supplement,
  never replace release-critical checks.
- Build once with recorded revision, runtime, lockfile/config inputs and immutable
  artifact digest. Promote that artifact; don't rebuild a different candidate per
  environment. Do not cache secrets or leak them via source maps/client bundles.
- Every branch gets a preview deployment, and it is the QA/UAT environment (there
  is no shared staging). Preview must isolate database/storage/queues/provider
  endpoints, use synthetic or sanitized data and short-lived scoped nonproduction
  credentials. Verify health, important user journeys, errors, authz/tenant denial,
  API compatibility, UI/a11y, migrations/backfill against production-shaped data,
  permission model and environment config. A new push is a new candidate: rerun
  the preview checks before approval. Clean up owned preview resources when the
  branch closes, under the organization's retention policy.
- Trunk health: CI runs on every PR and every push to `main`, fast enough to keep
  branches under a day. A red `main` stops the line until it is fixed forward or
  the offending commit is reverted. Every flag has an owner, a removal unit and a
  removal date; flags past their date are reported, and released flags are deleted.
- Anything a preview cannot prove (shared production data, real traffic and
  third-party production integrations) is covered in rollout: flags, canary or
  progressive exposure, with health signals and a rollback trigger.
- [CI runner](ci.md) executes declared commands, validates full schemas/revision-bound
  evidence and policy controls. Missing tools/config are failures; applicability
  exclusions require reason/approval, not automatic success.

## Production readiness and release

- Name release owner, approver, change window, impacted users/services and communication
  plan; check known incidents/dependencies/capacity. Document migrations, flags,
  configuration/secrets, compatibility, runbooks/support and recovery prerequisites.
- Choose appropriate rolling, blue/green, canary or cohort rollout. Define readiness,
  error/latency/traffic/saturation and business-metric baselines, observation window,
  numerical stop/rollback criteria and on-call response before deploying.
- Flags have owner, safe default, kill switch, cohorts/percentage and cleanup date.
  Separate deployment from enablement where useful; test both flag states.
- Require protected-environment/human authorization. Verify exact source/artifact/
  config/environment and ordered migrations; never infer deploy success from a tag.
- Post-deploy smoke checks exercise real readiness/dependencies, authentication,
  critical actions, queues/providers and negative/error cases. Observe metrics/logs/
  traces/alerts over the agreed window and compare business outcomes to baseline.
- Threshold breach -> pause rollout, disable flag, roll back or roll forward under
  the authorized recovery plan. Confirm recovery with evidence. Data rollback is
  separate from code rollback; never pretend deleted data reappears automatically.

## Observability and operational ownership

- Instrument before release: structured events with request/correlation/trace IDs,
  safe entity/tenant context, revision, outcome, duration and error category. Avoid
  PII/secrets and uncontrolled high-cardinality metric labels.
- Metrics include error rate, latency percentiles, traffic, saturation, queue lag,
  retry/timeout/dead-letter rate and feature-specific business success/failure.
  Traces cross meaningful async/provider boundaries where supported.
- Alerts are actionable and owned: signal, threshold/window, severity, routing,
  runbook and escalation. Avoid noise and unowned dashboards. Verify alert/readiness
  behavior rather than only adding config.
- Release owner stays accountable through observation; handoff names the next owner,
  known risks, dashboards, logs/traces, runbooks and follow-up tickets.

## Bug and hotfix protocol

- Classify incident severity separately from ticket priority: affected users,
  duration, business impact, security exposure and data-integrity risk. Escalate
  promptly; coordinate incident commander/on-call/comms, timestamp decisions and
  preserve sanitized evidence.
- Contain safely before broad repair: pause rollout, disable/isolate affected path,
  rate-limit, revert configuration or route traffic under authorization. Do not
  lose evidence or improvise destructive database repairs.
- Use the exact deployed revision/config as baseline. Branch from production;
  reproduce with safe fixtures and a failing regression test when feasible.
  Document constraints if production-only conditions cannot be reproduced.
- Patch only the proven cause/violated invariant; no opportunistic cleanup.
  Run regression plus affected consumer/authz/data/compatibility checks and build;
  independently review and use approved emergency CI/release path.
- Verify original symptom and service health, not just compilation. Monitor the
  expedited rollout against baseline and keep recovery immediately available.
- Reconcile partial operations, duplicate/lost provider effects, queue backlog/
  poison messages, stale cache and data integrity with explicit owners. Do not
  blindly replay payments/jobs or retry ambiguous outcomes.
- Backport/merge down the landed fix to normal development branches, resolve version
  differences, rerun tests and track any incomplete reconciliation.
- Publish timeline, impact, root cause, mitigation/fix, what worked/failed and
  owned corrective actions; update regression tests, runbooks and qualified lessons.
  Blameless review and recovery verification close the incident, not merely a merge.

## Documentation and working handoff

- Update README/API/SDK examples, configuration names, architecture/decision records,
  migration notes, changelog/release notes, user help, support and operational runbooks
  for implemented changes. Remove stale examples rather than duplicating them.
- Daily: inspect priority/incidents, sync agreed base, read review/CI feedback,
  work in small verified increments, keep stakeholders informed of changed risks.
  Ask early on domain decisions; explain trade-offs with evidence rather than
  unsupported certainty. Escalate blockers and revise estimates with assumptions.
- End-of-day/agent handoff: branch/revision, work done/remaining, dirty/uncommitted
  ownership, commands/results, pending reviews/approvals, decisions, risks and next
  concrete action. No transcript dump or unverified completion claim.
- Final receipt distinguishes observed facts, recommendations and unexecuted checks;
  include scope/changed files, acceptance evidence, risks, deployment state, recovery,
  unresolved issues, human actions and follow-up owner.
