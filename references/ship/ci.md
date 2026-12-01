# Executable CI and evidence

## Restore and configure

Install this bundle's locked Node 22+ tooling from `ship/` with `npm ci`.
The pinned Ajv/YAML parsers perform full schema/frontmatter validation, not a
hand-written JSON subset. This does not install product dependencies.

During init, discover existing product commands and create consuming-root
`ship-ci.json` matching [checks schema](init/ci/checks.schema.json):

```json
{
  "checks": [
    { "id": "unit", "kind": "unit", "command": ["node", "--test", "tests"] }
  ],
  "not_applicable": []
}
```

This example is intentionally incomplete, not a green default. `checks` requires
format/lint/types/unit/integration/build/secret_scan/dependency_audit/static_analysis.
Configure real existing tools and appropriate api_contract/migration/e2e/a11y/
performance checks. Invoke API tests for changed boundaries even without OpenAPI.
For genuinely inapplicable gates, add kind/reason/approved_by; approvals must be
reviewable and cannot waive applicable security, compatibility or required acceptance.

Commands are argv arrays, executed without a shell from the consuming root with
bounded timeout. Use the tool's real executable/Node CLI path. On Windows `.cmd`
wrappers are not portable executables: point to their Node entry point or an
explicit approved PowerShell script. Never put secrets in command arguments.
Only trusted reviewed config may execute here; forks get no privileged credentials.

```text
node ship\scripts\ci.mjs checks <repo-root>
node ship\scripts\ci.mjs security <repo-root>
node ship\scripts\ci.mjs contract <repo-root>
node ship\scripts\ci.mjs validate <repo-root> [state-path]
node ship\scripts\ci.mjs compliance <repo-root> [state-path]
```

Checks actually run and propagate nonzero/missing-tool/timeout failures. Receipts
in `.ship-ci-results/<mode>.json` contain revision, cwd, argv, exit code, result,
timestamp and explicit exclusions. Keep bounded sanitized tool logs as separate
CI artifacts under the repo's log-redaction policy. No stdout/stderr is persisted by
the runner because it may contain secrets; diagnose a failed command with approved
redaction rather than printing raw credentials.

## Governance

Selection is explicit state path or `.runs/ship/ACTIVE`, never lexicographically
latest folder. A broken pointer/invalid state fails; no run is explicitly
not-applicable in CI-only repos. Set `SHIP_REQUIRE_RUN=1` when this PR requires
ship governance, so a missing artifact cannot waive policy.

Since `.runs/` is normally ignored, CI must receive a sanitized run artifact
from an approved source before required governance validation. Bind it to the
tested commit and compare `SHIP_REVISION` to the checked-out revision. The CI
provider/parent sets that trusted value; never trust a PR-supplied override.

Create `governance/context.json` matching [context schema](init/ci/context.schema.json):
explicit risk, boundary/breaking/tenant/webhook/SDK/lifecycle/AI facts and data class.
Uncertain classification is a human question, not a false default. Change flags
must not contradict context.

Each other governance JSON follows the [agent evidence schema](init/ci/agent-result.schema.json)
and tested commit. A passed control lists `{ "id": "<policy requirement>", "evidence":
"<repo-relative artifact>" }`; artifacts must exist inside the repo. Failed
receipts, open critical/high/medium findings, unfulfilled `requires`, stale revision,
empty evidence and missing applicable controls fail.
[Policies](init/ci/policies.yaml) match every `when` predicate against explicit
context; every matching `requires` must have passed evidence. Advisory receipts do
not prove controls. File presence cannot prove a human actually reviewed or a scanner
ran: independent inspection/CI permissions and actual tool receipts remain required.

## Closure and deployment

Parent validates test/AC evidence and all review axes before setting governance_pass
or complete. Completed runs (or `SHIP_REQUIRE_VERIFICATION=1`) require `tests.json`
matching the [verification schema](tests.schema.json): current revision, passing
commands and acceptance, no gaps, and existing repository-relative proof artifacts.
The parent independently compares acceptance IDs to the approved PRD; a subset is
not completion. Review counters must be clear and risk 5 separately approved.
Advanced/formal runs also need `verification/report.json` matching the
[report schema](verification.schema.json): level equal to state, an auditor who is
not a model author, a GO audit, passing checks, no open counterexample, every
invariant traced to a passed test, existing evidence files and, for formal, a TLC or
Alloy check plus detected mutants. A recorded waiver (`gates.model_waived` plus the
report's `waiver` approval) replaces those findings, never the evidence files.
CI does not run TLC or Alloy; it validates the agent-recorded runs and their logs.
The router validates state structure, graph and approvals, not arbitrary
claims about live systems. Production release evidence additionally needs the
authorized environment, immutable artifact, smoke/health window and recovery owner.
This bundle can validate fixtures locally; only a consuming project can prove real
CI protection, service integration, scanner coverage and production behavior.
