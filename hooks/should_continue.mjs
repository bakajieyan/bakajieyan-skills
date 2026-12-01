#!/usr/bin/env node
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { out, shouldContinue } from "./lib/ship-run.mjs";

function loadState(pathArg) {
  let statePath = pathArg && resolve(pathArg);
  if (!statePath) {
    const pointer = join(process.cwd(), ".runs", "ship", "ACTIVE");
    if (!existsSync(pointer)) throw new Error("no state path and no .runs/ship/ACTIVE");
    const id = readFileSync(pointer, "utf8").trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)) throw new Error("invalid ACTIVE run ID");
    statePath = join(process.cwd(), ".runs", "ship", id, "state.json");
  }
  return { state: JSON.parse(readFileSync(statePath, "utf8")), runDir: dirname(statePath) };
}

if (process.argv[2] === "--self-check") {
  const example = JSON.parse(readFileSync(
    new URL("../references/ship/state.example.json", import.meta.url), "utf8",
  ));
  assert.equal(shouldContinue(example).dispatch[0], "ship-setup");
  const execute = structuredClone(example);
  execute.phases = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, i < 8 ? "done" : "pending"]));
  assert.equal(shouldContinue(execute).stop_reason, "prd-approval-required");
  execute.gates.prd_approved = true;
  assert.equal(shouldContinue(execute).dispatch[0], "ship-execute");
  execute.gates.model_review.block = 1;
  assert.equal(shouldContinue(execute).dispatch[0], "ship-model");
  execute.gates.model_waived = true;
  assert.equal(shouldContinue(execute).dispatch[0], "ship-execute");
  execute.units.u1 = {
    unit_id: "u1", status: "in-progress", execute_run_id: "worker",
    lease_until: "2099-01-01T00:00:00.000Z",
  };
  assert.equal(shouldContinue(execute).reattach[0].execute_run_id, "worker");
  const legacy = structuredClone(example);
  legacy.phases = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, "pending"]));
  delete legacy.verification_level;
  assert.equal(shouldContinue(legacy).migration.state.phases["7"], "skip");
  assert.equal(shouldContinue({}).stop_reason, "invalid-state");
  process.stdout.write("should_continue self-check ok\n");
} else {
  try {
    const { state, runDir } = loadState(process.argv[2]);
    const result = shouldContinue(state, { runDir });
    out(result);
    if (result.stop_reason === "invalid-state") process.exitCode = 1;
  } catch (error) {
    out({ next_phase: null, dispatch: [], stop_reason: "read-error", error: error.message });
    process.exitCode = 1;
  }
}
