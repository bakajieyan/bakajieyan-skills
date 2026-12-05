#!/usr/bin/env node
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { writeActive } from "../hooks/lib/ship-run.mjs";
import { stateErrors } from "../hooks/lib/validate-state.mjs";

const USAGE = [
  "usage: state.mjs activate <run-id>",
  "       state.mjs unit-done <state.json> <unit-id>",
  "       state.mjs summary <state.json>",
].join("\n");

const [command, ...args] = process.argv.slice(2);

function fail(message) {
  console.error(message);
  process.exit(1);
}

function load(path) {
  return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
}

function save(path, state) {
  const errors = stateErrors(state);
  if (errors.length) fail(`refusing to write invalid state:\n${errors.join("\n")}`);
  const temp = `${path}.tmp`;
  writeFileSync(temp, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  renameSync(temp, path);
}

function ready(state, id) {
  const unit = state.units[id];
  return unit.status === "pending" &&
    (unit.depends_on || []).every((dependency) => state.done_units.includes(dependency));
}

function markUnitDone(state, id) {
  const unit = state.units?.[id];
  if (!unit) throw new Error(`unknown unit ${id}`);
  if (unit.status === "done" && state.done_units.includes(id)) return { state, changed: false };
  const next = structuredClone(state);
  Object.assign(next.units[id], { status: "done", execute_run_id: null, started_at: null, lease_until: null });
  if (!next.done_units.includes(id)) next.done_units.push(id);
  next.frontier = next.frontier.filter((unitId) => unitId !== id);
  for (const unitId of Object.keys(next.units)) {
    if (!next.frontier.includes(unitId) && ready(next, unitId)) next.frontier.push(unitId);
  }
  next.updated_at = new Date().toISOString();
  return { state: next, changed: true };
}

function summarize(state) {
  const units = Object.values(state.units || {});
  const count = (status) => units.filter((unit) => unit.status === status).length;
  return {
    ticket_id: state.ticket_id,
    status: state.status,
    units_total: units.length,
    units_done: count("done"),
    units_in_progress: count("in-progress"),
    units_failed: count("failed"),
    frontier: state.frontier,
  };
}

if (command === "activate" && args.length === 1) {
  writeActive(process.cwd(), args[0]);
  console.log(`ACTIVE -> ${args[0]}`);
} else if (command === "unit-done" && args.length === 2) {
  const path = resolve(args[0]);
  let result;
  try {
    result = markUnitDone(load(path), args[1]);
  } catch (error) {
    fail(error.message);
  }
  if (result.changed) save(path, result.state);
  console.log(JSON.stringify({ unit: args[1], changed: result.changed, ...summarize(result.state) }));
} else if (command === "summary" && args.length === 1) {
  console.log(JSON.stringify(summarize(load(resolve(args[0])))));
} else {
  fail(USAGE);
}
