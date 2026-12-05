import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { shouldContinue } from "../hooks/lib/ship-run.mjs";

const PLAN = 5;
const SLICE = 6;
const MODEL = 7;
const EXECUTE = 8;
const REVIEW = 9;
const VERIFY = 10;
const ALL_DONE = 12;

function phasesAt(phase, length = 12) {
  return Object.fromEntries(Array.from({ length }, (_, i) => [i, i < phase ? "done" : "pending"]));
}

function stateAt(phase, overrides = {}) {
  return {
    ...JSON.parse(readFileSync(new URL("../references/ship/state.example.json", import.meta.url), "utf8")),
    pipeline_mode: "prd",
    prd_path: ".runs/ship/demo/prd.md",
    status: "in-progress",
    phases: phasesAt(phase),
    ...overrides,
    gates: {
      prd_approved: true, prd_review: { block: 0, harden: 0, note: 0 },
      model_review: { block: 0, harden: 0, note: 0 },
      design_audit: { critical: 0, high: 0, med: 0 },
      code_review: { critical: 0, high: 0, med: 0 },
      trust_review: { critical: 0, high: 0, med: 0 },
      ops_review: { critical: 0, high: 0, med: 0 },
      governance_pass: false,
      ...overrides.gates,
      prd_review: { block: 0, harden: 0, note: 0, ...overrides.gates?.prd_review },
      model_review: { block: 0, harden: 0, note: 0, ...overrides.gates?.model_review },
    },
  };
}

test("phase four dispatches the PRD writer", () => {
  assert.deepEqual(shouldContinue(stateAt(4)).dispatch, ["ship-prd"]);
});

test("a blocked PRD returns to its writer for amendment", () => {
  const result = shouldContinue(stateAt(4, {
    gates: { prd_approved: false, prd_review: { block: 1, harden: 0, note: 0 } },
  }));
  assert.deepEqual(result.dispatch, ["ship-prd"]);
});

test("execution cannot bypass PRD approval", () => {
  const result = shouldContinue(stateAt(EXECUTE, {
    gates: { prd_approved: false },
  }));
  assert.equal(result.stop_reason, "prd-approval-required");
  assert.deepEqual(result.dispatch, []);
});

test("stale worker leases cannot bypass product approval or migration", () => {
  const units = {
    u1: { unit_id: "u1", status: "in-progress", execute_run_id: "old", lease_until: "2020-01-01T00:00:00.000Z" },
  };
  assert.equal(shouldContinue(stateAt(EXECUTE, {
    units, gates: { prd_approved: false },
  })).stop_reason, "prd-approval-required");
  assert.equal(shouldContinue(stateAt(EXECUTE, {
    units, pipeline_mode: "contract",
  })).stop_reason, "migration-required");
});

test("PRD rejection cannot be bypassed by marking phase four done", () => {
  const result = shouldContinue(stateAt(EXECUTE, {
    gates: { prd_approved: true, prd_review: { block: 1 } },
  }));
  assert.equal(result.next_phase, 4);
  assert.deepEqual(result.dispatch, ["ship-prd"]);
});

test("PRD reflection stops at its configured bound", () => {
  const result = shouldContinue(stateAt(4, {
    loops: { prd_review: { iteration: 3, max: 3 } },
    gates: { prd_review: { block: 1 } },
  }));
  assert.equal(result.stop_reason, "loop-max");
  assert.deepEqual(result.dispatch, []);
});

for (const axis of ["code_review", "design_audit", "trust_review", "ops_review"]) {
  test(`${axis} blocks verification and respects the review-fix bound`, () => {
    const gates = {
      prd_approved: true,
      prd_review: { block: 0 },
      [axis]: { critical: 0, high: 1, med: 0 },
    };
    const open = shouldContinue(stateAt(VERIFY, { gates }));
    assert.equal(open.next_phase, REVIEW);
    assert.deepEqual(open.dispatch, ["ship-execute"]);
    const exhausted = shouldContinue(stateAt(REVIEW, {
      gates,
      loops: { review_fix: { iteration: 3, max: 3 } },
    }));
    assert.equal(exhausted.stop_reason, "loop-max");
    assert.deepEqual(exhausted.dispatch, []);
  });
}

test("advanced and formal runs dispatch the model author in the model phase", () => {
  for (const verification_level of ["advanced", "formal"]) {
    assert.deepEqual(shouldContinue(stateAt(MODEL, { verification_level })).dispatch, ["ship-model"]);
  }
});

test("a standard run leaves the model phase to the parent to skip", () => {
  assert.deepEqual(shouldContinue(stateAt(MODEL, { verification_level: "standard" })).dispatch, ["parent"]);
});

test("model blockers return to the model author before execution", () => {
  const result = shouldContinue(stateAt(EXECUTE, { gates: { model_review: { block: 1 } } }));
  assert.equal(result.next_phase, MODEL);
  assert.deepEqual(result.dispatch, ["ship-model"]);
});

test("a recorded human waiver releases the model gate", () => {
  const result = shouldContinue(stateAt(EXECUTE, {
    gates: { model_review: { block: 1 }, model_waived: true },
  }));
  assert.deepEqual(result.dispatch, ["ship-execute"]);
});

test("model reflection stops at its configured bound", () => {
  const result = shouldContinue(stateAt(MODEL, {
    loops: { model_review: { iteration: 3, max: 3 } },
    gates: { model_review: { block: 1 } },
  }));
  assert.equal(result.stop_reason, "loop-max");
  assert.equal(result.next_phase, MODEL);
  assert.deepEqual(result.dispatch, []);
});

test("model findings do not gate a standard run", () => {
  const result = shouldContinue(stateAt(EXECUTE, {
    verification_level: "standard",
    phases: { ...phasesAt(EXECUTE), 7: "skip" },
    gates: { model_review: { block: 1 } },
  }));
  assert.deepEqual(result.dispatch, ["ship-execute"]);
});

test("legacy run state requires explicit migration", () => {
  const result = shouldContinue(stateAt(4, {
    pipeline_mode: "contract",
    spec_path: ".runs/ship/demo/SPEC.md",
  }));
  assert.equal(result.stop_reason, "migration-required");
  assert.deepEqual(result.dispatch, []);
});

test("old PRD state keys also require migration", () => {
  const result = shouldContinue(stateAt(4, { gates: { spec_approved: true } }));
  assert.equal(result.stop_reason, "migration-required");
});

function legacyState(oldPhases) {
  const state = stateAt(0, { phases: oldPhases });
  delete state.verification_level;
  delete state.gates.model_review;
  delete state.loops.model_review;
  return state;
}

test("ten-phase runs are auto-mapped with plan before slice and a skipped model phase", () => {
  const old = { ...phasesAt(6, 10) };
  const result = shouldContinue(legacyState(old));
  const phases = result.migration.state.phases;
  assert.deepEqual(Object.keys(phases), Array.from({ length: 12 }, (_, i) => String(i)));
  assert.equal(phases[PLAN], "pending");
  assert.equal(phases[SLICE], "done");
  assert.equal(phases[MODEL], "skip");
  assert.equal(result.migration.state.verification_level, "standard");
  assert.deepEqual(result.migration.state.gates.model_review, { block: 0, harden: 0, note: 0 });
  assert.equal(result.next_phase, PLAN);
  assert.deepEqual(result.dispatch, ["parent"]);
});

test("an executing legacy run keeps its worker lease after mapping", () => {
  const state = legacyState(phasesAt(7, 10));
  state.units = { u1: { unit_id: "u1", status: "in-progress", execute_run_id: "live",
    lease_until: "2099-01-01T00:00:00.000Z" } };
  const result = shouldContinue(state);
  assert.equal(result.next_phase, EXECUTE);
  assert.equal(result.reattach?.[0]?.execute_run_id, "live");
});

test("a finished legacy run maps to finished phases, not new work", () => {
  const result = shouldContinue(legacyState(phasesAt(10, 10)));
  assert.equal(result.stop_reason, "phases-complete");
  assert.equal(result.migration.state.phases[11], "done");
});

test("finishing phases does not repeat verification or claim deployment", () => {
  const result = shouldContinue(stateAt(ALL_DONE));
  assert.equal(result.stop_reason, "phases-complete");
  assert.deepEqual(result.dispatch, []);
  assert.equal(result.migration, undefined);
});

test("planning remains a parent node without an unbundled architect", () => {
  assert.deepEqual(shouldContinue(stateAt(PLAN)).dispatch, ["parent"]);
});

test("slicing follows the plan", () => {
  assert.deepEqual(shouldContinue(stateAt(SLICE)).dispatch, ["ship-slice"]);
});

test("init does not require product approval", () => {
  const result = shouldContinue(stateAt(REVIEW, {
    pipeline_mode: "init", path: "init", gates: {},
  }));
  assert.equal(result.stop_reason, null);
  assert.deepEqual(result.dispatch, ["parent"]);
});

test("init completes on verified rails without delivery governance", () => {
  const init = { pipeline_mode: "init", path: "init", status: "complete", gates: { prd_approved: false } };
  assert.equal(shouldContinue(stateAt(ALL_DONE, init)).stop_reason, "complete");
  assert.equal(shouldContinue(stateAt(ALL_DONE, { ...init, pipeline_mode: "prd", path: "full" })).stop_reason,
    "invalid-state");
});

test("human pauses and terminal states retain their behavior", () => {
  for (const status of ["awaiting-human", "complete", "failed"]) {
    const result = shouldContinue(stateAt(status === "complete" ? ALL_DONE : EXECUTE, {
      status,
      gates: { governance_pass: status === "complete" },
      awaiting_human: status === "awaiting-human" ? {
        reason: "product-choice", blocked_on: "scope", asked_at: "2026-10-27T00:00:00.000Z",
        questions: [{ id: "scope", prompt: "Choose scope" }],
      } : null,
    }));
    assert.equal(result.stop_reason, status);
    assert.deepEqual(result.dispatch, []);
  }
});

test("a bulk human pause keeps every question and its options", () => {
  const questions = [
    { id: "scope", prompt: "Choose scope", options: ["narrow", "wide"], recommend: "narrow" },
    { id: "ac", prompt: "Pick checks", options: ["unit", "e2e"], allow_multiple: true },
  ];
  const result = shouldContinue(stateAt(3, {
    status: "awaiting-human",
    awaiting_human: { reason: "ambiguous-scope", blocked_on: "clarify", asked_at: "2026-11-28T00:00:00.000Z", questions },
  }));
  assert.equal(result.stop_reason, "awaiting-human");
  assert.deepEqual(result.questions, questions);
});

for (const [label, changes] of [
  ["single-option question", {
    status: "awaiting-human",
    awaiting_human: { reason: "product-choice", blocked_on: "scope", asked_at: "2026-11-28T00:00:00.000Z",
      questions: [{ id: "scope", prompt: "Choose scope", options: ["only one"] }] },
  }],
  ["empty phases", { phases: {} }],
  ["unknown status", { status: "apparently-done" }],
  ["negative review count", { gates: { code_review: { critical: 0, high: -1, med: 0 } } }],
  ["wrong mode", { pipeline_mode: "anything" }],
  ["missing pause details", { status: "awaiting-human" }],
  ["completion before verification", { status: "complete", gates: { governance_pass: true } }],
  ["escaped run directory", { run_dir: ".runs/ship/../../other" }],
  ["PRD outside this run", { prd_path: "prd.md" }],
  ["unknown verification level", { verification_level: "proof" }],
  ["modeled run skips the model phase", { phases: { ...phasesAt(EXECUTE), 7: "skip" } }],
]) {
  test(`invalid state stops instead of dispatching: ${label}`, () => {
    const result = shouldContinue(stateAt(EXECUTE, changes));
    assert.equal(result.stop_reason, "invalid-state");
    assert.deepEqual(result.dispatch, []);
    assert.ok(result.errors.length > 0);
  });
}

test("risk five requires separate high-risk approval", () => {
  assert.equal(shouldContinue(stateAt(EXECUTE, { risk: 5 })).stop_reason, "risk-approval-required");
  assert.deepEqual(shouldContinue(stateAt(EXECUTE, {
    risk: 5, gates: { risk_approved: true },
  })).dispatch, ["ship-execute"]);
});

for (const gates of [
  { governance_pass: true, code_review: { critical: 0, high: 1, med: 0 } },
  { governance_pass: true, prd_review: { block: 1 } },
  { governance_pass: true, model_review: { block: 1 } },
]) {
  test(`completion cannot conceal unresolved review: ${JSON.stringify(gates)}`, () => {
    assert.equal(shouldContinue(stateAt(ALL_DONE, { status: "complete", gates })).stop_reason, "invalid-state");
  });
}

test("a waived model blocker does not prevent completion", () => {
  const result = shouldContinue(stateAt(ALL_DONE, {
    status: "complete", gates: { governance_pass: true, model_review: { block: 1 }, model_waived: true },
  }));
  assert.equal(result.stop_reason, "complete");
});

test("high-risk completion retains its separate approval gate", () => {
  assert.equal(shouldContinue(stateAt(ALL_DONE, {
    status: "complete", risk: 5, gates: { governance_pass: true },
  })).stop_reason, "invalid-state");
});

test("a live lease reattaches instead of launching a duplicate worker", () => {
  const result = shouldContinue(stateAt(EXECUTE, {
    units: {
      u1: { unit_id: "u1", status: "in-progress", execute_run_id: "live",
        lease_until: "2099-01-01T00:00:00.000Z" },
    },
  }));
  assert.equal(result.reattach?.[0]?.execute_run_id, "live");
});

test("future or other-unit heartbeats do not resurrect expired workers", () => {
  const current = Date.parse("2026-10-27T00:00:00.000Z");
  const state = stateAt(EXECUTE, {
    units: { u1: { unit_id: "u1", status: "in-progress", execute_run_id: "old",
      lease_until: "2020-01-01T00:00:00.000Z" } },
  });
  assert.equal(shouldContinue(state, { now: current, lastHookAt: current + 1 }).reattach, undefined);
  assert.ok(shouldContinue(state, { now: current, lastHookAt: current + 1 }).redelegate);
});

for (const units of [
  { u1: { unit_id: "wrong", status: "pending" } },
  { u1: { unit_id: "u1", status: "pending", depends_on: ["missing"] } },
  { u1: { unit_id: "u1", status: "pending", depends_on: ["u2"] },
    u2: { unit_id: "u2", status: "pending", depends_on: ["u1"] } },
]) {
  test(`invalid unit graph is rejected: ${JSON.stringify(units)}`, () => {
    assert.equal(shouldContinue(stateAt(EXECUTE, { units })).stop_reason, "invalid-state");
  });
}

test("schema makes PRD the only delivery mode and requires the verification level", () => {
  const schema = JSON.parse(readFileSync(
    new URL("../references/ship/state.schema.json", import.meta.url), "utf8",
  ));
  assert.deepEqual(schema.properties.pipeline_mode.enum, ["prd", "init"]);
  assert.ok(schema.required.includes("prd_path"));
  assert.ok(schema.required.includes("verification_level"));
  assert.equal(schema.properties.spec_path, undefined);
  assert.ok(schema.properties.gates.required.includes("prd_approved"));
  assert.ok(schema.properties.gates.required.includes("prd_review"));
  assert.ok(schema.properties.gates.required.includes("model_review"));
  assert.equal(schema.properties.phases.required.length, 12);
});
