import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readFileSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./ci.mjs", import.meta.url));

function fixture(t) {
  const root = mkdtempSync(path.join(tmpdir(), "ship ci test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

function run(root, mode, env = {}) {
  return spawnSync(process.execPath, [cli, mode, root], {
    encoding: "utf8", env: { ...process.env, SHIP_REVISION: "fixture-revision", ...env },
  });
}

function governanceFixture(t, contextChanges = {}) {
  const root = fixture(t);
  const dir = path.join(root, ".runs", "ship", "demo");
  mkdirSync(path.join(dir, "governance"), { recursive: true });
  writeFileSync(path.join(root, ".runs", "ship", "ACTIVE"), "demo\n");
  const state = JSON.parse(readFileSync(new URL("../references/ship/state.example.json", import.meta.url), "utf8"));
  const context = {
    risk: 2, api_contract_changed: false, breaking_change: false,
    data_classification: "internal", tenant_boundary_touched: false,
    webhook_changed: false, sdk_untouched: false, data_lifecycle_changed: false,
    ai_retrieval_changed: false, ...contextChanges,
  };
  state.risk = context.risk;
  state.verification_level = "standard";
  state.change_flags = [];
  writeFileSync(path.join(dir, "state.json"), JSON.stringify(state));
  writeFileSync(path.join(dir, "governance", "context.json"), JSON.stringify(context));
  const evidence = {
    agent: "fixture-review", status: "passed", risk: "low", findings: [],
    timestamp: "2026-10-27T00:00:00.000Z", commit: "fixture-revision", controls: [],
  };
  const save = () => writeFileSync(path.join(dir, "governance", "review.json"), JSON.stringify(evidence));
  save();
  return { root, dir, state, context, evidence, save };
}

test("API schema and a test directory alone never count as a passed compatibility test", (t) => {
  const root = fixture(t);
  writeFileSync(path.join(root, "openapi.json"), "{}");
  mkdirSync(path.join(root, "tests", "contract"), { recursive: true });
  const result = run(root, "contract");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /ship-ci\.json|required/i);
});

for (const mode of ["security", "checks"]) {
  test(`${mode} fails explicitly without configured tools`, (t) => {
    const result = run(fixture(t), mode);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /ship-ci\.json|required/i);
  });
}

test("configured compatibility command really runs and propagates failure", (t) => {
  const root = fixture(t);
  writeFileSync(path.join(root, "ship-ci.json"), JSON.stringify({
    checks: [{ id: "api", kind: "api_contract", command: [process.execPath, "-e", "process.exit(7)"] }],
  }));
  const result = run(root, "contract");
  assert.notEqual(result.status, 0);
  const receipt = JSON.parse(readFileSync(path.join(root, ".ship-ci-results", "contract.json"), "utf8"));
  assert.equal(receipt.checks[0].exit_code, 7);
  assert.equal(receipt.green, false);
});

test("successful checks save command, revision, cwd and actual exit status", (t) => {
  const root = fixture(t);
  writeFileSync(path.join(root, "ship-ci.json"), JSON.stringify({
    checks: [{ id: "api", kind: "api_contract", command: [process.execPath, "-e", "console.log('verified')"] }],
  }));
  const result = spawnSync(process.execPath, [cli, "contract", root], {
    encoding: "utf8", env: { ...process.env, SHIP_REVISION: "fixture-revision" },
  });
  assert.equal(result.status, 0, result.stderr);
  const receipt = JSON.parse(readFileSync(path.join(root, ".ship-ci-results", "contract.json"), "utf8"));
  assert.equal(receipt.green, true);
  assert.equal(receipt.revision, "fixture-revision");
  assert.equal(receipt.checks[0].exit_code, 0);
  assert.equal(receipt.checks[0].cwd, root);
});

test("an explicitly selected missing run fails rather than falling back to another run", (t) => {
  const root = fixture(t);
  mkdirSync(path.join(root, ".runs", "ship"), { recursive: true });
  writeFileSync(path.join(root, ".runs", "ship", "ACTIVE"), "missing\n");
  const result = run(root, "validate");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /missing|ENOENT/i);
});

test("no run is an explicit CI-only skip, not fabricated governance approval", (t) => {
  const result = run(fixture(t), "validate");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /not-applicable.*no active run/i);
});

test("worktree preset never copies live secrets and uses frozen installs", () => {
  const text = readFileSync(new URL("../references/ship/init/worktrees.json", import.meta.url), "utf8");
  assert.doesNotMatch(text, /Copy-Item|cp\s/);
  assert.match(text, /bun install --frozen-lockfile/);
  assert.match(text, /pnpm install --frozen-lockfile/);
});

test("valid low-risk governance validates schemas and current revision", (t) => {
  const { root } = governanceFixture(t);
  assert.equal(run(root, "validate").status, 0);
});

for (const status of ["failed", "not-a-status"]) {
  test(`invalid or failed governance evidence cannot pass: ${status}`, (t) => {
    const f = governanceFixture(t);
    f.evidence.status = status;
    f.save();
    assert.notEqual(run(f.root, "validate").status, 0);
  });
}

test("a stale commit cannot prove a policy control", (t) => {
  const f = governanceFixture(t);
  f.evidence.commit = "previous";
  f.save();
  const result = run(f.root, "validate");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /stale/);
});

test("sensitive-data policy requires every control, not an arbitrary JSON file", (t) => {
  const f = governanceFixture(t, { risk: 4, data_classification: "restricted" });
  const result = run(f.root, "compliance");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /sensitive-data-change.*privacy_review/);
});

test("schema-valid current evidence with all applicable controls passes", (t) => {
  const f = governanceFixture(t, { risk: 4, data_classification: "restricted" });
  writeFileSync(path.join(f.dir, "proof.txt"), "inspectable proof");
  f.evidence.controls = ["privacy_review", "security_review", "tests", "documentation"]
    .map((id) => ({ id, evidence: ".runs/ship/demo/proof.txt" }));
  f.save();
  assert.equal(run(f.root, "compliance").status, 0);
});

test("advisory findings cannot satisfy required policy controls", (t) => {
  const f = governanceFixture(t, { risk: 4, data_classification: "restricted" });
  f.evidence.status = "advisory";
  f.save();
  assert.notEqual(run(f.root, "compliance").status, 0);
});

test("an evidence directory is not an inspectable proof file", (t) => {
  const f = governanceFixture(t, { risk: 4, data_classification: "restricted" });
  f.evidence.controls = ["privacy_review", "security_review", "tests", "documentation"]
    .map((id) => ({ id, evidence: ".runs/ship/demo/governance" }));
  f.save();
  const result = run(f.root, "validate");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /file/);
});

test("legacy run validation fails instead of silently adopting new keys", (t) => {
  const f = governanceFixture(t);
  f.state.spec_path = "SPEC.md";
  writeFileSync(path.join(f.dir, "state.json"), JSON.stringify(f.state));
  assert.notEqual(run(f.root, "validate").status, 0);
});

test("policy context cannot contradict a touched tenant boundary", (t) => {
  const f = governanceFixture(t);
  f.state.change_flags = ["tenancy"];
  writeFileSync(path.join(f.dir, "state.json"), JSON.stringify(f.state));
  assert.match(run(f.root, "validate").stderr, /contradicts tenancy/);
});

test("missing commands and timed-out commands fail with explicit receipts", (t) => {
  const root = fixture(t);
  for (const command of [["ship-nonexistent-command"], [process.execPath, "-e", "setTimeout(()=>{},10000)"]]) {
    writeFileSync(path.join(root, "ship-ci.json"), JSON.stringify({
      checks: [{ id: "api", kind: "api_contract", command, timeout_ms: 20 }],
    }));
    assert.notEqual(run(root, "contract").status, 0);
    const receipt = JSON.parse(readFileSync(path.join(root, ".ship-ci-results", "contract.json"), "utf8"));
    assert.equal(receipt.green, false);
    assert.equal(receipt.checks[0].result, "failed");
    assert.ok(receipt.checks[0].error);
  }
});

test("completion cannot pass without revision-bound verification evidence", (t) => {
  const f = governanceFixture(t);
  f.state.status = "complete";
  f.state.phases = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, "done"]));
  f.state.gates.prd_approved = true;
  f.state.gates.governance_pass = true;
  writeFileSync(path.join(f.dir, "state.json"), JSON.stringify(f.state));
  const result = run(f.root, "validate");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /tests.json|verification/i);
});

function completedRun(t) {
  const f = governanceFixture(t);
  f.state.status = "complete";
  f.state.phases = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, "done"]));
  f.state.gates.prd_approved = true;
  f.state.gates.governance_pass = true;
  writeFileSync(path.join(f.dir, "state.json"), JSON.stringify(f.state));
  writeFileSync(path.join(f.dir, "proof.txt"), "reviewable test and acceptance evidence");
  const tests = {
    revision: "fixture-revision", green: true,
    checks: [{ command: "node --test", exit_code: 0, result: "passed", evidence: ".runs/ship/demo/proof.txt" }],
    acceptance: [{ id: "AC1", status: "passed", evidence: ".runs/ship/demo/proof.txt" }],
    gaps: [], summary: "verified",
    verdict: {
      result: "PASS", verifier: "verify-run-1", authors: ["execute-run-1"],
      revision: "fixture-revision", patch_id: "patch-a", live_evidence: ".runs/ship/demo/proof.txt",
    },
  };
  const save = () => writeFileSync(path.join(f.dir, "tests.json"), JSON.stringify(tests));
  save();
  return { ...f, tests, save };
}

test("completion accepts proven checks and acceptance, but rejects stale or missing proof", (t) => {
  const { tests, save, ...f } = completedRun(t);
  assert.equal(run(f.root, "validate").status, 0);
  tests.revision = "old";
  save();
  assert.match(run(f.root, "validate").stderr, /verification/);
  tests.revision = "fixture-revision";
  tests.acceptance[0].evidence = "missing-proof.txt";
  save();
  assert.notEqual(run(f.root, "validate").status, 0);
  tests.acceptance[0].evidence = ".runs/ship/demo/proof.txt";
  tests.gaps = ["untested failure path"];
  save();
  assert.match(run(f.root, "validate").stderr, /verification/);
});

for (const [label, change, pattern] of [
  ["missing verdict", (v, tests) => { delete tests.verdict; }, /verdict/],
  ["failing verdict", (v) => { v.result = "FAIL"; }, /verdict/],
  ["author verifying its own code", (v) => { v.verifier = "execute-run-1"; }, /independent/],
  ["missing live evidence", (v) => { v.live_evidence = "missing-live.txt"; }, /ENOENT|missing/i],
]) {
  test(`completion rejects a verdict that cannot be trusted: ${label}`, (t) => {
    const f = completedRun(t);
    change(f.tests.verdict, f.tests);
    f.save();
    const result = run(f.root, "validate");
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, pattern);
  });
}

test("a verdict survives a rebase only while its patch is unchanged", (t) => {
  const f = completedRun(t);
  f.tests.verdict.revision = "pre-rebase-revision";
  f.save();
  assert.equal(run(f.root, "validate", { SHIP_PATCH_ID: "patch-a" }).status, 0);
  const drifted = run(f.root, "validate", { SHIP_PATCH_ID: "patch-b" });
  assert.notEqual(drifted.status, 0);
  assert.match(drifted.stderr, /patch/);
});

function formalRun(t) {
  const f = completedRun(t);
  f.state.verification_level = "formal";
  writeFileSync(path.join(f.dir, "state.json"), JSON.stringify(f.state));
  const proof = ".runs/ship/demo/proof.txt";
  const report = {
    level: "formal", model_path: proof,
    invariants: [{ id: "INV-1", text: "one effect per key", kind: "safety", acceptance: ["AC1"] }],
    checks: [{ id: "tlc-1", tool: "tlc", spec: "Spec.tla", command: "java -cp tla2tools.jar tlc2.TLC Spec.tla",
      tool_version: "2.19", result: "passed", distinct_states: 100, evidence: proof }],
    counterexamples: [{ id: "cx-1", property: "INV-1", trace: proof, disposition: "fixed-model" }],
    mutations: [{ id: "m-1", change: "drop dedupe", expected_violation: "INV-1", detected: true, evidence: proof }],
    traceability: [{ invariant: "INV-1", acceptance: "AC1", test: "duplicate request test", status: "passed" }],
    coverage: { states_modeled: 3, transitions_modeled: 4, invariants_checked: 1, liveness_checked: 0, failure_scenarios: 2 },
    assumptions: ["store and effect commit atomically"], known_omissions: ["key expiry"],
    audit: { auditor: "model-review-1", authors: ["model-1"], verdict: "GO", block: 0, harden: 0, note: 0 },
  };
  mkdirSync(path.join(f.dir, "verification"), { recursive: true });
  const saveReport = () => writeFileSync(path.join(f.dir, "verification", "report.json"), JSON.stringify(report));
  saveReport();
  return { ...f, report, saveReport };
}

test("formal completion accepts an independently audited, checked and mutation-tested model", (t) => {
  const f = formalRun(t);
  const result = run(f.root, "validate");
  assert.equal(result.status, 0, result.stderr);
});

test("formal completion fails without a verification report", (t) => {
  const f = formalRun(t);
  rmSync(path.join(f.dir, "verification"), { recursive: true });
  assert.match(run(f.root, "validate").stderr, /report\.json|ENOENT/);
});

for (const [label, change, pattern] of [
  ["auditor wrote the model", (r) => { r.audit.auditor = "model-1"; }, /independent auditor/],
  ["open counterexample", (r) => { r.counterexamples[0].disposition = "open"; }, /counterexamples/],
  ["undetected mutant", (r) => { r.mutations[0].detected = false; }, /mutants/],
  ["no mutants at all", (r) => { r.mutations = []; }, /mutants/],
  ["property tests only", (r) => { r.checks[0].tool = "property_test"; }, /TLC or Alloy/],
  ["model check not run", (r) => { r.checks[0].result = "not-run"; }, /unrun/],
  ["invariant without a test", (r) => { r.invariants.push({ id: "INV-2", text: "x", kind: "safety", acceptance: ["AC1"] }); }, /proving test/],
  ["NO-GO audit", (r) => { r.audit.verdict = "NO-GO"; r.audit.block = 1; }, /not GO/],
  ["missing check evidence", (r) => { r.checks[0].evidence = "missing-log.txt"; }, /ENOENT|missing/i],
  ["level disagrees with state", (r) => { r.level = "advanced"; }, /disagrees/],
]) {
  test(`formal completion rejects untrustworthy model evidence: ${label}`, (t) => {
    const f = formalRun(t);
    change(f.report);
    f.saveReport();
    const result = run(f.root, "validate");
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, pattern);
  });
}

test("a human waiver needs approval evidence and then releases open model findings", (t) => {
  const f = formalRun(t);
  f.state.gates.model_waived = true;
  writeFileSync(path.join(f.dir, "state.json"), JSON.stringify(f.state));
  f.report.counterexamples[0].disposition = "waived";
  f.saveReport();
  assert.match(run(f.root, "validate").stderr, /waiver needs approval evidence/);
  f.report.waiver = { approved_by: "owner", approved_at: "2026-11-28T00:00:00.000Z",
    reason: "liveness out of scope for this release", scope: "cx-1" };
  f.saveReport();
  assert.equal(run(f.root, "validate").status, 0);
});

test("Bash adapters execute actual checks and preserve paths containing spaces", (t) => {
  const root = fixture(t);
  symlinkSync(fileURLToPath(new URL("../", import.meta.url)), path.join(root, "ship"), "junction");
  writeFileSync(path.join(root, "ship-ci.json"), JSON.stringify({
    checks: ["api_contract", "secret_scan", "dependency_audit", "static_analysis"].map((kind) => ({
      id: kind, kind, command: [process.execPath, "-e", "process.exit(0)"],
    })),
  }));
  const bash = process.platform === "win32" ? "C:\\Program Files\\Git\\bin\\bash.exe" : "bash";
  const portableRoot = root.replaceAll("\\", "/");
  for (const [script, mode] of [
    ["contract", "contract"], ["security", "security"], ["validate", null], ["compliance", null],
  ]) {
    const adapter = fileURLToPath(new URL(`../references/ship/init/ci/${script}.sh`, import.meta.url))
      .replaceAll("\\", "/");
    const result = spawnSync(bash, [adapter, portableRoot], {
      encoding: "utf8", env: { ...process.env, SHIP_REVISION: "fixture-revision" },
    });
    assert.equal(result.status, 0, `${script}: ${result.stderr}`);
    if (mode) {
      const receipt = JSON.parse(readFileSync(path.join(root, ".ship-ci-results", `${mode}.json`), "utf8"));
      assert.equal(receipt.green, true);
    } else assert.match(result.stdout, /not-applicable/);
  }
});
