# Validation probe

Phase 5 records how this run can be checked. Phase 7 adds invariant tests on advanced/formal runs. Phase 8 executes those checks. Phase 10 re-runs them on the integrated tree.

Write env fields on `state.json` (optional in [`state.schema.json`](state.schema.json)):

| Field | Holds |
| ----- | ----- |
| `program_type` | `cli` · `service` · `web` · `lib` · `job` · `mixed` |
| `computer_use` | `true` when a browser or desktop session is required to prove the change |
| `toolchain` | One command that checks the unit (`bun test`, `npm run check:lint`, …) |
| `launch` | How to start the app under test, or `n/a` |

On each frontier unit:

| Field | Holds |
| ----- | ----- |
| `validation_method` | `unit` · `integration` · `e2e` · `static` · `manual` |
| `validation_criteria` | Checkable outcome (what must be true) |
| `validation_evidence` | Command, test name, or artifact path that proves it |

`ship-execute` runs the unit check and records evidence before commit. `ship-verify` re-checks the same methods against the integrated branch. A unit with no method is not done.

Map every required PRD acceptance criterion to a scenario and proving test or
explicit manual artifact. Performance thresholds require baseline/after measurements;
output shapes and failure responses require assertions, not a proxy check.

Use focused commands first, then repository-required affected-package lint, types,
tests and reproducible build. Add integration/API compatibility, migration, authz/
tenant isolation, E2E and security scans based on changed surfaces. Preserve required
root-wide gates when the consuming repo mandates them; do not invent a full-workspace
lint requirement for every small unit.

Evidence includes actual command, working directory, revision, exit code, expected
and observed result, timestamp and bounded log/artifact path. Missing tool/access,
unrun required checks and failing required manual proof block green. Baseline failures
must be distinguished from regressions; neither is silently converted into success.

After failure record classification, cause and a recurrence test/guard before retry.
Code defects return to execute; ambiguous intended behavior returns to the PRD writer
and approval. After final docs/integration changes, rerun affected checks. Deployment
smoke/health evidence is separate from local verification.

## Fast feedback first

Agents self-correct only as fast as their checks answer. More loops per hour means
longer unattended runs.

- Phase 0 measures the fastest check that can fail on the area being changed (one
  test file, one package's typecheck, lint on touched files) and records it in
  `baseline.json` as `fast_loop: { command, duration_ms }`, beside the full required
  suite as `full_loop`. A fast loop slower than a few seconds, or a check that only
  runs in CI or against cloud services, is a [readiness](on-ramps.md#readiness)
  finding, not something to work around silently.
- Order checks cheapest first: types and lint, then the unit seam, then integration,
  then E2E. Run the expensive tiers once the cheap ones are green.
- Prefer local deterministic fakes or mock services for external dependencies
  (third-party APIs, queues, cloud services), so a unit runs on a laptop with fixed
  responses. Keep each fake honest with a contract test against the real interface or
  its published schema, run where the repository runs contract checks. A fake never
  stands in for the live lane of the [independent verdict](#independent-verdict).
- A missing tier the changed surface needs (lint, types, unit, integration,
  performance, security) is a recorded gap and a retro candidate.

Measured numbers follow the [performance checklist](work-types.md#performance) before
they are reported or used to accept a unit.

Model evidence (advanced/formal) lives in `verification/report.json`
([schema](verification.schema.json)): each check records the exact command, tool
version, result, state count and log path, as for any other check. A model check is
design evidence; it never replaces tests on the real surface.

## Independent verdict

An author checks what it meant to build, so its own result is not a verdict. Phase 10
records one verdict in `tests.json` `verdict`, produced by an agent that wrote none of
the code (fresh context; a different model vendor when the host has one):

| Field | Holds |
| ----- | ----- |
| `result` | `PASS`, `PASS+NOTES` or `FAIL` |
| `verifier` | Identity of the verifying agent run |
| `authors` | Identities of every agent run that wrote code in this run |
| `revision` | Commit the verdict ran against |
| `patch_id` | `git diff <base_ref>...<revision> \| git patch-id --stable` first field |
| `live_evidence` | Repository-relative artifact from driving the change as a user would |
| `notes` | Nonblocking observations (`PASS+NOTES`) or the failing behavior (`FAIL`) |

The verifier re-runs the gates, drives the load-bearing behavior on the real surface
(UI, CLI, API, job) with the repository's control tooling or a named driver, and audits
the diff. A verdict without the live lane is not `PASS`. It blocks only for a failing
run at the head, a bug a user would hit, or a wrong shipped doc.

A verdict covers a patch, not a commit. After a rebase, compare patch IDs: equal keeps
the verdict (checks still rerun at the new head); different needs a fresh verdict. A
rebase or minor fix gets one fresh verifier; new behavior or a large new diff gets the
full verification again; a wording-only change needs none. CI rejects completion when
the verdict fails, names an author as verifier, or its patch no longer matches.
