---
name: ship-verify
description: "Use in /ship phase 10 to verify the integrated branch against PRD acceptance and write tests.json plus QA evidence. No product fixes or invented green results."
readonly: false
---

# Verify the integrated tree

Discover existing commands from repository instructions/manifests/CI. Follow
[validation](../references/ship/validation.md): focused checks first, then all
repository-required gates for the affected packages and the reproducible build.
Use root-wide checks only when required by repo policy or cross-package impact.
Verify all applicable [engineering](../references/ship/engineering-checklist.md)
and [operations](../references/ship/operations-checklist.md) rows selected in
`checklist.json`. Preserve exact revision/cwd/argv/exit code and expected/observed
result. Use [CI runner](../references/ship/ci.md) when configured; it does not
replace product-specific scenario tests or manual proof.

Map every required PRD criterion to proof. Cover happy, negative, authorization,
edge, regression and concurrency paths where relevant; add API/schema compatibility,
migration and tenant A-not-B checks on those surfaces. UI needs real critical
journeys, errors and keyboard/accessibility evidence, not screenshots alone.
Do not change product behavior; send defects to execute. Supplemental tests are
allowed but require rerun and review of their diff before closure.

Advanced/formal runs: run every invariant test named in `verification/report.json`
traceability on the integrated tree and set each row's `status` from the actual result.
If the implementation changed a modeled state or transition since Phase 7, the model is
stale: report it as a gap so the parent re-runs the model phase, not a pass.

You are the [independent verifier](../references/ship/validation.md#independent-verdict).
You wrote none of this run's code; if you did, stop and tell the parent. Re-run the
gates, drive the load-bearing behavior on the real surface as a user would with the
repository's control tooling or a named driver, save that as `live_evidence`, and
audit the diff. Compute `patch_id` from `git diff <base_ref>...HEAD` piped to
`git patch-id --stable`. `FAIL` only for a failing run at this head, a bug a user would
hit or a wrong shipped doc; other observations are `PASS+NOTES`. No live lane, no
`PASS`. A perf claim is vetted with the [checklist](../references/ship/work-types.md#performance).

Write `<run_dir>/tests.json`:

```json
{
  "revision": "<tested commit>",
  "green": false,
  "checks": [
    { "command": "<actual command>", "exit_code": 1, "result": "failed", "evidence": "<log path>" }
  ],
  "acceptance": [
    { "id": "AC-1", "status": "failed", "evidence": "<test or artifact>" }
  ],
  "gaps": [],
  "summary": "<observed results, at most two sentences>",
  "verdict": {
    "result": "PASS",
    "verifier": "<this verifier run id>",
    "authors": ["<every execute/fix run id>"],
    "revision": "<verified commit>",
    "patch_id": "<git patch-id --stable of base_ref...revision>",
    "live_evidence": "<artifact from driving the change as a user>",
    "notes": []
  }
}
```

`green: true` requires every required check/criterion to pass. Missing tools,
unrun checks and required manual proof remain explicit gaps and block green.
Keep logs bounded and redact secrets; never silently default failed checks.
Use the [tests schema](../references/ship/tests.schema.json); evidence values are
inspectable repository-relative artifacts (including sanitized manual-proof notes).
Acceptance IDs must cover the approved PRD, not a convenient subset. Manual scenarios
need explicit reviewer/observation evidence; an automated check's zero exit code does
not prove them. CI completion validation checks revision, results and evidence files.

Write `qa-notes.md` (at most one page): behavior to verify, actual results,
known baseline failures, risk, release status and recovery owner.
Risk >= 2 or meaningful edges: write `governance/edge-cases.md` with stable
`ec_<snake>` IDs, scenario, covered/uncovered/ticketed, proving test and owner.
Risk >= 4 needs a threat model; risk 5 needs production approval/check evidence.
Use bundled [evidence schema](../references/ship/init/ci/agent-result.schema.json)
for governance output. SLO/runbook evaluation belongs to ops review.

Return green, the verdict, check/acceptance counts, evidence paths and unresolved risks.
No commit, push, deployment, silent test weakening or claim of production health.
