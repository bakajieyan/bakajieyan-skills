import { existsSync, readFileSync, mkdirSync, appendFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stateErrors } from "./validate-state.mjs";

export function readStdin() {
  return new Promise((resolve, reject) => {
    const chunks = [];
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => chunks.push(c));
    process.stdin.on("end", () => resolve(chunks.join("")));
    process.stdin.on("error", reject);
  });
}

export function parseJson(text) {
  return JSON.parse(text || "{}");
}

export function out(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

export function workspaceRoot(payload) {
  const roots = payload.workspace_roots;
  if (Array.isArray(roots) && roots[0]) return roots[0];
  return process.cwd();
}

export const LAST_PHASE = 11;

export function derivedPhase(phases = {}) {
  for (let i = 0; i <= LAST_PHASE; i += 1) {
    const s = phases[String(i)];
    if (s === "active" || s === "pending") return i;
  }
  return LAST_PHASE;
}

// Phases 0-9 (slice before plan, release inside verify) -> 0-11 with a model phase.
const LEGACY_PHASE_MAP = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 5, 7: 8, 8: 9, 9: 10 };

export function migrateLegacyPhases(state) {
  const phases = state?.phases;
  if (!phases || typeof phases !== "object" || Object.keys(phases).length !== 10 ||
      !Object.hasOwn(phases, "9") || Object.hasOwn(phases, "10")) {
    return null;
  }
  const migrated = structuredClone(state);
  migrated.phases = { 7: "skip", 11: phases["9"] };
  for (const [legacy, current] of Object.entries(LEGACY_PHASE_MAP)) {
    migrated.phases[current] = phases[legacy];
  }
  migrated.verification_level ??= "standard";
  migrated.gates = { ...migrated.gates, model_review: migrated.gates?.model_review ?? { block: 0, harden: 0, note: 0 } };
  if (migrated.loops) migrated.loops.model_review ??= { iteration: 0, max: 3 };
  return migrated;
}

function sevOpen(counts) {
  if (!counts) return false;
  return (counts.critical || 0) + (counts.high || 0) + (counts.med || 0) > 0;
}

export const DEFAULT_LEASE_TTL_MS = 7_200_000;
export const DEFAULT_HEARTBEAT_MS = 600_000;

export function mintLease(now = Date.now(), ttlMs = DEFAULT_LEASE_TTL_MS) {
  return {
    started_at: new Date(now).toISOString(),
    lease_until: new Date(now + ttlMs).toISOString(),
  };
}

export function lastHookAt(runDir, unitId, workerId) {
  if (!runDir) return 0;
  const path = join(runDir, "hooks", "events.jsonl");
  if (!existsSync(path)) return 0;
  const lines = readFileSync(path, "utf8").trim().split("\n").filter(Boolean);
  for (const line of lines.reverse()) {
    const event = JSON.parse(line);
    if (event.unit_id === unitId && event.execute_run_id === workerId) {
      return Date.parse(event.at || "") || 0;
    }
  }
  return 0;
}

export function unitReceiptPath(runDirRel, unitId) {
  return `${runDirRel.replace(/\\/g, "/")}/units/${unitId}.json`;
}

export function staleLeaseUnits(state, now = Date.now()) {
  const units = state.units || {};
  const stale = [];
  for (const [id, unit] of Object.entries(units)) {
    if (!unit || unit.status !== "in-progress" || !unit.execute_run_id) continue;
    const until = Date.parse(unit.lease_until || "");
    if (!Number.isFinite(until) || until <= now) {
      const unit_id = unit.unit_id || id;
      stale.push({
        unit_id,
        execute_run_id: unit.execute_run_id,
        lease_until: unit.lease_until || null,
        sha: unit.sha || null,
        checkout_path: unit.checkout_path || null,
        receipt_path: state.run_dir ? unitReceiptPath(state.run_dir, unit_id) : null,
      });
    }
  }
  return stale;
}

export function shouldContinue(state, opts = {}) {
  if (!state || typeof state !== "object" || Array.isArray(state)) {
    return { next_phase: null, dispatch: [], stop_reason: "invalid-state", errors: ["state must be an object"] };
  }
  const loops = state.loops || {};
  const gates = state.gates || {};
  if (
    state.pipeline_mode === "contract" ||
    Object.hasOwn(state, "spec_path") ||
    Object.hasOwn(loops, "spec_review") ||
    Object.hasOwn(gates, "spec_approved") ||
    Object.hasOwn(gates, "spec_review")
  ) {
    return { next_phase: derivedPhase(state.phases || {}), dispatch: [], stop_reason: "migration-required", status: state.status };
  }
  const migrated = migrateLegacyPhases(state);
  if (!migrated) return route(state, opts);
  return { ...route(migrated, opts), migration: { from: "phases-0-9", to: "phases-0-11", state: migrated } };
}

function route(state, opts) {
  const now = opts.now ?? Date.now();
  const status = state.status;
  const next_phase = derivedPhase(state.phases || {});
  const loops = state.loops || {};
  const gates = state.gates || {};
  const errors = stateErrors(state);
  if (errors.length) {
    return { next_phase, dispatch: [], stop_reason: "invalid-state", status, errors };
  }
  if (status === "complete" || status === "failed") {
    return { next_phase, dispatch: [], stop_reason: status, status };
  }
  if (status === "awaiting-human") {
    return { next_phase, dispatch: [], stop_reason: status, status, questions: state.awaiting_human.questions };
  }

  const prdLoop = loops.prd_review || { iteration: 0, max: 3 };
  const modelLoop = loops.model_review || { iteration: 0, max: 3 };
  const fixLoop = loops.review_fix || { iteration: 0, max: 3 };
  const reviewOpen = ["code_review", "design_audit", "trust_review", "ops_review"]
    .some((axis) => sevOpen(gates[axis]));
  const modelBlocked = state.verification_level !== "standard" &&
    (gates.model_review?.block || 0) > 0 && gates.model_waived !== true;
  if (prdLoop.iteration >= prdLoop.max && (gates.prd_review?.block || 0) > 0) {
    return { next_phase: 4, dispatch: [], stop_reason: "loop-max", status };
  }
  if (modelLoop.iteration >= modelLoop.max && modelBlocked) {
    return { next_phase: 7, dispatch: [], stop_reason: "loop-max", status };
  }
  if (fixLoop.iteration >= fixLoop.max && reviewOpen) {
    return { next_phase: 9, dispatch: [], stop_reason: "loop-max", status };
  }

  if ((gates.prd_review?.block || 0) > 0) {
    return { next_phase: 4, dispatch: ["ship-prd"], stop_reason: null, status };
  }
  if (next_phase >= 5 && state.pipeline_mode !== "init" && gates.prd_approved !== true) {
    return { next_phase, dispatch: [], stop_reason: "prd-approval-required", status };
  }
  if (next_phase >= 7 && modelBlocked) {
    return { next_phase: 7, dispatch: ["ship-model"], stop_reason: null, status };
  }
  if (next_phase >= 8 && state.risk === 5 && gates.risk_approved !== true) {
    return { next_phase, dispatch: [], stop_reason: "risk-approval-required", status };
  }
  if (next_phase >= 9 && reviewOpen) {
    return { next_phase: 9, dispatch: ["ship-execute"], stop_reason: null, status };
  }
  if (Object.keys(state.phases || {}).length > 0 &&
      Object.values(state.phases).every((phase) => phase === "done" || phase === "skip")) {
    return { next_phase, dispatch: [], stop_reason: "phases-complete", status };
  }
  if (state.pipeline_mode === "init") {
    return { next_phase, dispatch: ["parent"], stop_reason: null, status };
  }

  const live = next_phase === 8 ? Object.entries(state.units || {})
    .filter(([, unit]) => unit.status === "in-progress" && unit.execute_run_id &&
      Date.parse(unit.lease_until || "") > now)
    .map(([id, unit]) => ({ unit_id: id, execute_run_id: unit.execute_run_id })) : [];
  if (live.length) {
    return { next_phase, dispatch: ["ship-execute"], stop_reason: null, status, reattach: live };
  }
  const stale = next_phase === 8 ? staleLeaseUnits(state, now) : [];
  if (stale.length > 0) {
    const heartbeatMs = state.lease_heartbeat_ms || DEFAULT_HEARTBEAT_MS;
    const reattach = [];
    const redelegate = [];
    for (const unit of stale) {
      const beat = opts.lastHookAt ?? lastHookAt(opts.runDir, unit.unit_id, unit.execute_run_id);
      (beat && now >= beat && now - beat < heartbeatMs ? reattach : redelegate).push(unit);
    }
    return {
      next_phase: 8, dispatch: ["ship-execute"], stop_reason: null, status,
      ...(reattach.length ? { reattach } : {}),
      ...(redelegate.length ? { redelegate } : {}),
    };
  }

  const dispatchByPhase = {
    0: ["parent"],
    1: ["ship-setup"],
    2: ["ship-setup"],
    3: ["ship-grill"],
    4: ["ship-prd"],
    5: ["parent"],
    6: ["ship-slice"],
    7: [state.verification_level === "standard" ? "parent" : "ship-model"],
    8: ["ship-execute"],
    9: ["ship-review"],
    10: ["ship-verify"],
    11: ["parent"],
  };

  return {
    next_phase,
    dispatch: dispatchByPhase[next_phase] || ["parent"],
    stop_reason: null,
    status,
  };
}

export function writeActive(root, id) {
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)) throw new Error("invalid ACTIVE run ID");
  const base = join(root, ".runs", "ship");
  mkdirSync(base, { recursive: true });
  writeFileSync(join(base, "ACTIVE"), `${id}\n`, "utf8");
}

export function findActiveRun(root) {
  const base = join(root, ".runs", "ship");
  if (!existsSync(base)) return null;

  const pointer = join(base, "ACTIVE");
  if (!existsSync(pointer)) return null;
  const id = readFileSync(pointer, "utf8").trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)) throw new Error("invalid ACTIVE run ID");
  const statePath = join(base, id, "state.json");
  const state = JSON.parse(readFileSync(statePath, "utf8"));
  const errors = stateErrors(state);
  if (errors.length) throw new Error(`invalid ACTIVE state: ${errors.join("; ")}`);
  if (state.ticket_id !== id) throw new Error("ACTIVE state and selected run disagree");
  return state.status === "in-progress" || state.status === "awaiting-human"
    ? { id, dir: join(base, id), state, statePath }
    : null;
}

export function appendEvent(runDir, event) {
  const hookDir = join(runDir, "hooks");
  mkdirSync(hookDir, { recursive: true });
  const line = JSON.stringify({ at: new Date().toISOString(), ...event }) + "\n";
  appendFileSync(join(hookDir, "events.jsonl"), line, "utf8");
}

export function writeJson(runDir, name, data) {
  const hookDir = join(runDir, "hooks");
  mkdirSync(hookDir, { recursive: true });
  writeFileSync(join(hookDir, name), JSON.stringify(data, null, 2) + "\n", "utf8");
}

export function runBanner(run) {
  if (!run) return "";
  const s = run.state;
  const phase = derivedPhase(s.phases);
  return `Active /ship ${s.ticket_id || run.id} · path=${s.path} · phase ${phase} · status=${s.status}. Hooks append .runs/ship/${run.id}/hooks/ only — parent writes state.json gates.`;
}
