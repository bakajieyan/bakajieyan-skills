import { readFileSync } from "node:fs";
import Ajv from "ajv";

const schema = JSON.parse(readFileSync(
  new URL("../../references/ship/state.schema.json", import.meta.url), "utf8",
));
const validate = new Ajv({ allErrors: true }).compile(schema);

export function stateErrors(state) {
  const errors = [];
  if (!validate(state)) {
    return validate.errors.map((error) => `${error.instancePath || "/"} ${error.message}`);
  }
  if (state.run_dir !== `.runs/ship/${state.ticket_id}`) {
    errors.push("run_dir must match ticket_id");
  }
  if (state.prd_path !== `${state.run_dir}/prd.md`) {
    errors.push("prd_path must be the run-local prd.md");
  }
  if ((state.pipeline_mode === "init") !== (state.path === "init")) {
    errors.push("init path and mode must match");
  }
  const modeled = state.verification_level !== "standard";
  if (modeled && state.phases["7"] === "skip") {
    errors.push(`${state.verification_level} verification cannot skip the model phase`);
  }
  const units = state.units || {};
  const done = new Set(state.done_units);
  for (const [id, unit] of Object.entries(units)) {
    if (unit.unit_id !== id) errors.push(`unit ${id} must match its key`);
    for (const dependency of unit.depends_on || []) {
      if (!Object.hasOwn(units, dependency)) errors.push(`unit ${id} has unknown dependency ${dependency}`);
    }
    if ((unit.status === "done") !== done.has(id)) errors.push(`done_units disagrees with unit ${id}`);
  }
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) {
      errors.push(`unit dependency cycle at ${id}`);
      return;
    }
    if (visited.has(id) || !units[id]) return;
    visiting.add(id);
    for (const dependency of units[id].depends_on || []) visit(dependency);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of Object.keys(units)) visit(id);
  for (const id of [...state.frontier, ...state.done_units]) {
    if (!units[id]) errors.push(`unknown unit ${id}`);
  }
  for (const id of state.frontier) {
    const unit = units[id];
    if (unit && (unit.status !== "pending" && unit.status !== "in-progress" ||
        (unit.depends_on || []).some((dependency) => !done.has(dependency)))) {
      errors.push(`frontier unit ${id} is not ready`);
    }
  }
  if (state.status === "complete") {
    if (Object.values(state.phases).some((phase) => phase !== "done" && phase !== "skip")) {
      errors.push("complete requires all phases done or skip");
    }
    const governed = state.pipeline_mode === "init" || state.gates.governance_pass;
    if (!governed || state.frontier.length ||
        Object.values(units).some((unit) => unit.status !== "done" && unit.status !== "skip")) {
      errors.push("complete requires governance and finished units");
    }
    if (state.pipeline_mode === "prd" && !state.gates.prd_approved) {
      errors.push("complete requires PRD approval");
    }
    if (state.gates.prd_review.block ||
        ["design_audit", "code_review", "trust_review", "ops_review"].some((axis) =>
          ["critical", "high", "med"].some((severity) => state.gates[axis][severity] > 0))) {
      errors.push("complete requires all blocking review findings resolved");
    }
    if (state.risk === 5 && !state.gates.risk_approved) {
      errors.push("complete requires separate high-risk approval");
    }
    if (modeled && state.gates.model_review.block && !state.gates.model_waived) {
      errors.push("complete requires model blockers resolved or a recorded waiver");
    }
  }
  return errors;
}
