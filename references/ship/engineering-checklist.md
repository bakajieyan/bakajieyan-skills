# Detailed engineering gates

These are phase instructions, not optional background reading. Parent selects
applicable rows during phases 0-7; execute applies them; independent review and
verification check the resulting evidence. Mark each selected row passed, blocked
or not-applicable with reason and owner in run-local `checklist.json`. A recommendation
is not an executed check. Product intent stays in the PRD; file-level design stays
in `design.json`.

## Planning probes

Phase 5 probes each changed surface. Use existing repository procedures only when
installed and relevant. Keep `surface_skills` distinct from `stack_skills` (max 3).
Retain matched surfaces through execute and union new diff matches at review; never
load the whole procedure library.

| Surface | Checks / optional procedure |
| ------- | --------------------------- |
| State machine, concurrency, money, ownership, tenant rules | Verification level and formal triggers; bundled [patterns](../../skills/formal-verification/patterns/README.md) (`formal-verification`) |
| Retry, timeout, external I/O | Bounded attempts, jitter, cancellation, idempotency |
| External service or cloud dependency | Local deterministic fake or mock service for unit and integration loops, kept honest by a contract test ([fast feedback](validation.md#fast-feedback-first)) |
| Schema/DB changes | Expand -> migrate/backfill -> validate -> contract; separately deployable destructive step |
| API, SDK, webhook, event | Consumers, versioning, schema compatibility, limits, failure responses, contract tests |
| Tenancy/IAM/billing | Deny paths, cross-tenant tests, entitlement/idempotency boundaries |
| Reliability/flags | SLO impact, rollback/kill switch, recovery, runbook; ops review |
| Trust/privacy/data lifecycle/AI | Classification, minimization, retention, export/deletion, vendor boundaries; trust review |
| Domain/backend/agent graph | Existing module homes, inward dependencies, state transitions, outbox where justified; no speculative infrastructure |
| UI/customer/growth/accessibility | Existing design system, real journeys, errors, keyboard/a11y, performance; prototype only if needed |
| Secrets/tool servers/SEO/changelog/lint | Existing matching procedures, no new agent solely for a job title |

Keep existing naming/suffix conventions; do not force hexagonal folders onto UI or a
non-hex backend. Observability must expose actionable outcomes at changed I/O
boundaries without logging secrets or PII.

## Intake, investigation and decisions

- Read the whole issue, links, screenshots, logs and related history. Classify
  feature/bug/hotfix/refactor/performance/security/infrastructure/migration/docs.
  Record user/business impact, urgency, severity, priority, owner and dependencies;
  severity is not interchangeable with priority.
- Define the user problem, success metric, required behavior, exclusions, constraints,
  assumptions and unknowns. Do not turn a proposed solution into an unquestioned goal.
  Resolve consequential unknowns through the human gate. Estimates include uncertainty,
  external dependencies and rollout effort; avoid unsupported commitments.
- Inspect manifests/lockfiles, README/agent instructions, architecture, scripts,
  tests, CI/hooks, environment examples, generated code and existing implementations.
  Build the dependency map: apps, packages, shared types, exports, services,
  integrations, data stores, queue workers, schedules and deployment boundaries.
- Trace a real execution path from UI/client -> API/auth -> domain/service -> data/
  provider -> queue/worker -> response/UI/telemetry. Compare expected versus actual.
  Reproduce bugs and name the violated invariant, not just the visible symptom.
  Consider stale caches, concurrency, authz, malformed input, schema/version skew,
  environment differences and provider failures before choosing a fix.
- Record baseline revision, dirty paths, observed behavior, existing check failures,
  performance measurements and available tools. Search prior art/helpers before
  adding logic. Keep a recoverable baseline for configuration upgrades.
- Plan affected files, boundary changes, tests, migration/config changes, observability,
  feature flags, docs, rollout and recovery. Compare viable alternatives, cost,
  coupling and reversibility; record why the smallest complete design wins.
  Seek domain/architecture/database/security/release expertise when those boundaries
  are substantial. Roles are accountability, not a requirement to create more agents.

## Branch, implementation and self-review

- Start from the documented correct base; production hotfixes use the exact deployed
  baseline. Do not mix unrelated branches/work, reset dirty files or hide conflicts.
  Use the repo's branch/commit/merge conventions; push/rebase/history changes follow
  explicit permissions. Review status and diff continually, including generated files
  and lockfile changes. Never stage unrelated edits.
- Implement vertical behavior slices, not disconnected layers. Use the smallest
  correct change; separate transport, business logic, persistence and infrastructure
  along existing seams. Do not invent a second architecture tree.
- Preserve type safety, explicit errors, deterministic behavior, backward compatibility
  and published naming/exports. Reuse shared helpers; avoid unnecessary dependencies,
  speculative abstraction, dead code, commented-out alternatives and debugging output.
- Configuration, validation and authorization are not bypassed to make tests pass.
  Use configured tools rather than hand-edit generated files. Keep source and generated
  clients/schema outputs synchronized through the real generator.
- Self-review asks: all AC met? unexpected behavior? unrelated diff? complete error
  paths? safe side effects? correct permissions? missing tests? performance/coupling?
  documentation and release implications? A self-review does not replace independent review.

## Runtime boundaries and state transitions

- Static types do not validate runtime input. HTTP bodies/params/query, environment,
  stored records, queue payloads and provider responses need appropriate runtime
  validation. Reject unknown/invalid values using repo-standard explicit errors.
- UI checks improve UX; enforce authentication, authorization, ownership, tenant/
  resource scope and business invariants again at server/domain boundaries.
- Specify request/response/event shapes, required/optional/null fields, limits,
  defaults, status/error codes and failure responses. Validate provider responses
  and job payload versions, not only outgoing requests.
- Model meaningful state changes: allowed current state, preconditions, atomic update/
  transaction or compare-and-set, concurrent winner/loser response, idempotency,
  audit event, external side effect, timeout and recovery. Never assign arbitrary
  statuses or report success for a partial transition.
- Test accepted and rejected transitions, invalid input, unauthorized/foreign resource,
  duplicate request, concurrent request, interrupted request and recovery.

## Database and migrations

- Review database work separately, even a small schema diff. Inspect representative
  data volume, existing null/duplicate/invalid rows, foreign keys/unique constraints,
  indexes/query plans, readers/writers, reports/exports, workers/schedules and other
  services sharing the data. Estimate locks, duration and production load.
- Expand compatible nullable schema/index first. Backfill in monitored bounded,
  restartable batches. Switch reads/writes while old/new instances coexist.
  Reconcile old/new values and prove consumers migrated before a later contraction.
  Separate deployments/units when needed; avoid a rolling-deploy rename/drop/NOT NULL
  that breaks the old version.
- Test empty-database setup, representative schema upgrade, data preservation,
  historical null/duplicate/bad values, indexes/constraints, backfill restart and
  partial failure, old/new application compatibility and query performance at scale.
- Define backup/restore and data repair/roll-forward for destructive changes.
  Code rollback does not undo a migration or external mutation. Test the chosen
  recovery procedure with synthetic or properly sanitized data, never casually copied
  production customer data.

## Remote calls, webhooks and asynchronous work

- Define connect/operation timeout, cancellation, retryable failures, bounded attempt/
  elapsed budget and exponential backoff with jitter where appropriate.
  A timeout may happen after a provider succeeds: use idempotency keys/deduplication,
  status reconciliation and an explicit ambiguous-outcome state instead of blind retry.
- Webhooks: authenticate signatures against the original payload, check timestamp/
  replay policy, deduplicate event IDs, handle duplicates and out-of-order events,
  version payloads, limit resource use and acknowledge according to provider SLA.
  Persist/queue safely before ack when required; do not mark unprocessed work complete.
- Jobs: validate payload/version, define retry eligibility, poison/dead-letter handling,
  monitoring, safe replay, at-least-once duplication and worker concurrency. Preserve
  in-flight work during shutdown. Queue lag, retries and failures must be observable.
- Distributed side effects are not covered by a local DB transaction. Define durable
  handoff/outbox, saga/compensation or reconciliation only where needed; record partial
  completion and recovery ownership. Do not introduce a broker/saga speculatively.

## Security and privacy

- Review server-side authentication/session/token expiry and authorization independently
  of UI controls. Include tenant/resource ownership, privilege escalation and deny paths.
  Security-sensitive auth, payment, secrets, sensitive-data and trust-boundary changes
  need independent security expertise plus tool-backed checks before PR/release.
- Check relevant injection/SQL safety, XSS/output encoding, SSRF, CSRF, redirects,
  uploads/path traversal, unsafe deserialization, mass assignment/writable sensitive
  fields, rate/body/resource/pagination limits, CORS and cookies. Error messages must
  not reveal sensitive internals; workers and admin paths cannot bypass authorization.
  Use established crypto/auth libraries, not improvised mechanisms.
- Keep secrets out of source, client bundles, logs, traces, screenshots, tickets,
  PRs and artifacts. Use scoped credentials; know rotation and emergency revocation.
  No production credentials/data in local/test/preview worktrees.
- Minimize/classify sensitive data, enforce encryption/access/retention where required,
  scoped export/deletion and safe logging. Verify dependency vulnerabilities and secrets
  with actual scanners; tool presence or agent assurance is not a passed scan.
  Compliance mapping is advisory control -> implementation -> evidence -> gap.
  Review support/admin access, Docker base images/build dependencies and intentional
  lockfile changes. Production configuration must not retain development defaults.

## Configuration and compatibility

- Document required environment names and safe defaults; missing required values fail
  fast. Distinguish development/preview/staging/production configuration. Verify URLs,
  OAuth callbacks, CORS, cookie domains/flags, database/queue destinations, timezone/
  locale and compatibility with already running versions.
- Flags have default, owner, rollout/kill-switch plan and expiry/removal work. Test
  both enabled/disabled paths and old clients during rollout; disabled code still
  needs safe schema/config.
- Inventory API/event consumers before renaming/removing request/response/error fields
  or changing nullability/defaults, pagination/sorting, timing and retry semantics.
  Old/new servers and workers must tolerate in-flight/queued old/new messages.
  Prefer additive versioned evolution and deprecation. Update OpenAPI/generated SDKs,
  consumers, changelog and compatibility tests; approve intentional breakage explicitly.

## Frontend, accessibility and performance

- Check loading/empty/error/success states, form validation/feedback, double-submit
  prevention, optimistic update rollback, stale/racing requests and session expiry.
  Verify navigation/deep links, browser refresh, hydration/client-server boundaries,
  responsive layouts, supported browsers and correct user-facing text/localization.
  Include disabled state, pagination/filter/sort interaction, sensitive client cache/
  rendering, console errors and failed network requests. Cache invalidation and stale
  data must be correct, not just visually plausible.
- Use semantic roles and accessible names; labels/descriptions/error announcements;
  keyboard order/navigation and visible focus; headings/landmarks/skip links.
  Do not convey status by color alone. Verify contrast, zoom/reflow, reduced motion
  and touch targets. Automate applicable checks and manually prove critical keyboard/
  assistive-technology journeys. Core-journey accessibility regressions block release.
- Measure affected bundle/render/network behavior, large lists, unnecessary requests,
  image/assets and real critical journeys. SEO/metadata when public-facing. Performance
  claims require baseline/after measurements against a stated budget, not intuition.

## Backend and monorepo

- Transactions enforce invariants; retries cannot multiply side effects. Stable error
  mapping, timeouts, rate/resource limits, indexes/query plans, bounded queries/
  pagination and correct cache invalidation/TTL must match expected workloads.
  Real readiness/health checks and graceful shutdown must reflect dependencies and
  preserve in-flight requests/jobs, not merely return HTTP 200.
- Verify only intended packages/apps changed; dependency direction, public exports and
  workspace dependency conventions remain valid. Check transitive consumers of shared
  contracts, not only the edited package. Lockfile/generator changes must be expected.
- Task graph dependencies, cache inputs/outputs and build-time environment declarations
  must be correct. Verify no hidden local paths or stale cache masking failures,
  independently build affected packages and check package exports/generated artifacts.
  Docker build contexts include needed workspace files; deployments target the correct
  app and preserve independent build/deploy boundaries where intended.

## Testing, review and evidence

- Start with AC -> scenarios -> unit/integration/API/migration/E2E/manual evidence.
  Many focused unit tests, real integration boundaries and a few critical E2E journeys.
  Include happy/edge/negative/authz/concurrency/failure/recovery/regression cases.
  High-risk paths may justify property/fuzz/load/fault-injection tests; name why.
- Bug test should fail before fix and pass after. Avoid mocking away the behavior under
  test, asserting implementation trivia, only testing happy paths, or claiming coverage
  from test names/directories. Cover real side effects and affected consumers.
- Run fast focused checks first, then formatting/lint/types/schema/policy, related tests,
  affected builds and required CI/deeper risk checks. Missing tools/unrun/manual gaps
  are recorded, not silently green. Never weaken or delete tests to pass.
- Independent reviewers inspect actual diff, callers, AC and check output. They assess
  scope creep, coupling, compatibility, security, data integrity and operational impact.
  Explain decisions, address each finding, request re-review after material changes,
  and resolve blockers rather than merely dismissing threads.
- PR describes problem/solution, acceptance, meaningful commits, actual commands/results,
  migrations/config/flags, consumer impact, risks, rollout and recovery. Required CI,
  review approvals and resolved blocking discussions precede merge; branch protection
  cannot be replaced by an agent receipt.
