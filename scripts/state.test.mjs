import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./state.mjs", import.meta.url));
const example = JSON.parse(readFileSync(new URL("../references/ship/state.example.json", import.meta.url), "utf8"));

function run(cwd, ...args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });
}

function unit(id, status, depends_on = []) {
  return { unit_id: id, status, depends_on };
}

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), "ship-state-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "state.json");
  const state = structuredClone(example);
  state.units = {
    a: { ...unit("a", "in-progress"), execute_run_id: "w1", started_at: "x", lease_until: "y", sha: "abc" },
    b: unit("b", "pending", ["a"]),
    c: unit("c", "pending", ["a", "b"]),
  };
  state.frontier = ["a"];
  writeFileSync(file, `\uFEFF${JSON.stringify(state)}`, "utf8");
  return { dir, file };
}

test("activate writes only the run ID to the ACTIVE pointer", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "ship-state-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  assert.equal(run(dir, "activate", "demo-run").status, 0);
  assert.equal(readFileSync(join(dir, ".runs", "ship", "ACTIVE"), "utf8"), "demo-run\n");
  assert.notEqual(run(dir, "activate", "../escape").status, 0);
  assert.equal(existsSync(join(dir, "demo-run")), false);
});

test("unit-done clears the lease, keeps the revision and opens dependents", (t) => {
  const { dir, file } = setup(t);
  const result = run(dir, "unit-done", file, "a");
  assert.equal(result.status, 0, result.stderr);
  const state = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual(state.done_units, ["a"]);
  assert.deepEqual(state.frontier, ["b"]);
  assert.equal(state.units.a.status, "done");
  assert.equal(state.units.a.execute_run_id, null);
  assert.equal(state.units.a.lease_until, null);
  assert.equal(state.units.a.sha, "abc");
  assert.equal(JSON.parse(result.stdout).units_done, 1);
});

test("unit-done is idempotent when a command is retried", (t) => {
  const { dir, file } = setup(t);
  assert.equal(run(dir, "unit-done", file, "a").status, 0);
  const before = readFileSync(file, "utf8");
  const again = run(dir, "unit-done", file, "a");
  assert.equal(again.status, 0);
  assert.equal(JSON.parse(again.stdout).changed, false);
  assert.equal(readFileSync(file, "utf8"), before);
});

test("unit-done refuses unknown units and leaves state untouched", (t) => {
  const { dir, file } = setup(t);
  const before = readFileSync(file, "utf8");
  assert.notEqual(run(dir, "unit-done", file, "missing").status, 0);
  assert.equal(readFileSync(file, "utf8"), before);
});

test("set applies several typed assignments in one validated write", (t) => {
  const { dir, file } = setup(t);
  const gate = join(dir, "gate.json");
  writeFileSync(gate, JSON.stringify({ critical: 0, high: 2, med: 1 }), "utf8");
  const result = run(dir, "set", file, "phases.1=done", "phases.2=active", "loops.review_fix.iteration=2",
    "gates.prd_approved=true", `gates.code_review=@${gate}`);
  assert.equal(result.status, 0, result.stderr);
  const state = JSON.parse(readFileSync(file, "utf8"));
  assert.equal(state.phases["1"], "done");
  assert.equal(state.phases["2"], "active");
  assert.equal(state.loops.review_fix.iteration, 2);
  assert.equal(state.gates.prd_approved, true);
  assert.deepEqual(state.gates.code_review, { critical: 0, high: 2, med: 1 });
  assert.deepEqual(JSON.parse(result.stdout).set.length, 5);
  assert.equal(JSON.parse(run(dir, "get", file, "phases.2").stdout), "active");
});

test("set is a no-op on retry and keeps updated_at", (t) => {
  const { dir, file } = setup(t);
  assert.equal(run(dir, "set", file, "phases.1=done").status, 0);
  const before = readFileSync(file, "utf8");
  const again = run(dir, "set", file, "phases.1=done");
  assert.equal(JSON.parse(again.stdout).changed, false);
  assert.equal(readFileSync(file, "utf8"), before);
});

test("set refuses schema violations and unsafe paths without writing", (t) => {
  const { dir, file } = setup(t);
  const before = readFileSync(file, "utf8");
  const invalid = run(dir, "set", file, "status=apparently-done");
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /invalid state/);
  assert.notEqual(run(dir, "set", file, "__proto__.polluted=true").status, 0);
  assert.notEqual(run(dir, "set", file, "no-equals-sign").status, 0);
  assert.equal(readFileSync(file, "utf8"), before);
});

test("pause records every question and resume clears it, both safe to retry", (t) => {
  const { dir, file } = setup(t);
  const awaiting = join(dir, "awaiting.json");
  writeFileSync(awaiting, JSON.stringify({
    reason: "product-choice", blocked_on: "clarify round 1",
    questions: [{ id: "scope", prompt: "Choose scope", options: ["narrow", "wide"], recommend: "narrow" }],
  }), "utf8");

  assert.equal(run(dir, "pause", file, awaiting).status, 0);
  const paused = JSON.parse(readFileSync(file, "utf8"));
  assert.equal(paused.status, "awaiting-human");
  assert.equal(paused.awaiting_human.questions[0].recommend, "narrow");
  assert.ok(paused.awaiting_human.asked_at);
  assert.equal(JSON.parse(run(dir, "pause", file, awaiting).stdout).changed, false);

  assert.equal(run(dir, "resume", file).status, 0);
  const resumed = JSON.parse(readFileSync(file, "utf8"));
  assert.equal(resumed.status, "in-progress");
  assert.equal(resumed.awaiting_human, null);
  assert.equal(JSON.parse(run(dir, "resume", file).stdout).changed, false);
});

test("summary reports counts from state", (t) => {
  const { dir, file } = setup(t);
  const summary = JSON.parse(run(dir, "summary", file).stdout);
  assert.equal(summary.units_total, 3);
  assert.equal(summary.units_in_progress, 1);
  assert.deepEqual(summary.frontier, ["a"]);
});

test("unknown commands print usage", () => {
  const dir = tmpdir();
  mkdirSync(dir, { recursive: true });
  const result = run(dir, "nonsense");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /usage/);
});
