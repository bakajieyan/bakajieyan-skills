import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { shouldContinue, lastHookAt, findActiveRun, parseJson } from "../hooks/lib/ship-run.mjs";

function fixture(t) {
  const root = mkdtempSync(path.join(tmpdir(), "ship-hook-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

function stateAt(phase, type = "thin") {
  const state = JSON.parse(readFileSync(new URL("../references/ship/state.example.json", import.meta.url), "utf8"));
  state.path = type;
  state.gates.prd_approved = true;
  state.phases = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, i < phase ? "done" : "pending"]));
  return state;
}

for (const type of ["thin", "full", "ops", "hotfix"]) {
  test(`${type} follows approved planning, modeling, implementation, review, verify and release responsibilities`, () => {
    const expected = ["parent", "ship-setup", "ship-setup", "ship-grill", "ship-prd",
      "parent", "ship-slice", "ship-model", "ship-execute", "ship-review", "ship-verify", "parent"];
    for (let phase = 0; phase <= 11; phase++) {
      assert.equal(shouldContinue(stateAt(phase, type)).dispatch[0], expected[phase]);
    }
  });
}

test("unit heartbeats never match another worker or an anonymous global event", (t) => {
  const root = fixture(t);
  mkdirSync(path.join(root, "hooks"));
  writeFileSync(path.join(root, "hooks", "events.jsonl"), [
    { at: "2026-10-27T00:00:00.000Z", unit_id: "one", execute_run_id: "worker-one" },
    { at: "2026-10-27T00:01:00.000Z", unit_id: "two", execute_run_id: "worker-two" },
    { at: "2026-10-27T00:02:00.000Z" },
  ].map(JSON.stringify).join("\n") + "\n");
  assert.equal(lastHookAt(root, "one", "worker-one"), Date.parse("2026-10-27T00:00:00.000Z"));
  assert.equal(lastHookAt(root, "one", "different"), 0);
});

test("CLI reads hook events beside an absolute state path even from another cwd", (t) => {
  const root = fixture(t);
  const dir = path.join(root, ".runs", "ship", "demo");
  mkdirSync(path.join(dir, "hooks"), { recursive: true });
  const state = stateAt(8);
  state.units = { u1: { unit_id: "u1", status: "in-progress",
    execute_run_id: "expired", lease_until: "2020-01-01T00:00:00.000Z" } };
  writeFileSync(path.join(dir, "state.json"), JSON.stringify(state));
  writeFileSync(path.join(dir, "hooks", "events.jsonl"), JSON.stringify({
    at: new Date().toISOString(), unit_id: "u1", execute_run_id: "expired",
  }) + "\n");
  const result = spawnSync(process.execPath, [
    fileURLToPath(new URL("../hooks/should_continue.mjs", import.meta.url)), path.join(dir, "state.json"),
  ], { cwd: tmpdir(), encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).reattach[0].execute_run_id, "expired");
});

test("malformed hook payloads fail explicitly instead of becoming empty objects", () => {
  assert.throws(() => parseJson("{broken"), /JSON|property/i);
});

test("an invalid ACTIVE pointer never falls back to another run", (t) => {
  const root = fixture(t);
  const base = path.join(root, ".runs", "ship");
  mkdirSync(path.join(base, "other"), { recursive: true });
  writeFileSync(path.join(base, "ACTIVE"), "missing\n");
  writeFileSync(path.join(base, "other", "state.json"), JSON.stringify(stateAt(7)));
  assert.throws(() => findActiveRun(root), /missing|ENOENT/);
});

test("ACTIVE state must identify the selected run", (t) => {
  const root = fixture(t);
  const base = path.join(root, ".runs", "ship");
  mkdirSync(path.join(base, "other"), { recursive: true });
  writeFileSync(path.join(base, "ACTIVE"), "other\n");
  writeFileSync(path.join(base, "other", "state.json"), JSON.stringify(stateAt(7)));
  assert.throws(() => findActiveRun(root), /selected run|disagree/);
});
