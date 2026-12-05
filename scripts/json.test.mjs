import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./json.mjs", import.meta.url));

function run(cwd, ...args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });
}

function setup(t) {
  const root = mkdtempSync(join(tmpdir(), "ship-json-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const runDir = join(root, ".runs", "ship", "demo");
  mkdirSync(runDir, { recursive: true });
  return { root, runDir };
}

const validTests = {
  revision: "abc123",
  green: true,
  checks: [{ command: "npm test", exit_code: 0, result: "passed", evidence: "tests.log" }],
  acceptance: [{ id: "AC-1", status: "passed", evidence: "tests.log" }],
  gaps: [],
  summary: "all checks pass",
  verdict: {
    result: "PASS", verifier: "verify-agent", authors: ["execute-agent"],
    revision: "abc123", patch_id: "p1", live_evidence: "preview smoke",
  },
};

test("set creates a unit receipt and edits it in place", (t) => {
  const { root, runDir } = setup(t);
  const receipt = join(runDir, "units", "u1.json");
  assert.equal(run(root, "set", receipt, "unit_id=u1", "status=in-progress", "iterations=1").status, 0);
  const created = run(root, "set", receipt, "status=done", "sha=abc123");
  assert.equal(created.status, 0, created.stderr);
  assert.deepEqual(JSON.parse(readFileSync(receipt, "utf8")),
    { unit_id: "u1", status: "done", iterations: 1, sha: "abc123" });
  assert.equal(JSON.parse(run(root, "get", receipt, "status").stdout), "done");
});

test("set is a no-op on retry", (t) => {
  const { root, runDir } = setup(t);
  const gate = join(runDir, "code_review.json");
  assert.equal(run(root, "set", gate, "standards.high=1").status, 0);
  const before = readFileSync(gate, "utf8");
  assert.equal(JSON.parse(run(root, "set", gate, "standards.high=1").stdout).changed, false);
  assert.equal(readFileSync(gate, "utf8"), before);
});

test("schema-backed files are validated before every write", (t) => {
  const { root, runDir } = setup(t);
  const tests = join(runDir, "tests.json");
  const source = join(root, "tests.source.json");
  writeFileSync(source, JSON.stringify(validTests), "utf8");

  assert.notEqual(run(root, "set", tests, "green=true").status, 0);
  assert.equal(existsSync(tests), false);

  assert.equal(run(root, "put", tests, source).status, 0);
  const before = readFileSync(tests, "utf8");
  const invalid = run(root, "set", tests, "verdict.result=MAYBE");
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /invalid tests\.json/);
  assert.equal(readFileSync(tests, "utf8"), before);
  assert.equal(run(root, "set", tests, "verdict.result=PASS+NOTES").status, 0);
});

test("files outside .runs/ship and unsafe paths are refused", (t) => {
  const { root, runDir } = setup(t);
  const outside = join(root, "package.json");
  writeFileSync(outside, "{}", "utf8");
  assert.notEqual(run(root, "set", outside, "scripts.test=evil").status, 0);
  assert.equal(readFileSync(outside, "utf8"), "{}");
  assert.notEqual(run(root, "set", join(runDir, "x.json"), "__proto__.polluted=true").status, 0);
  assert.match(run(root, "nonsense").stderr, /usage/);
});
