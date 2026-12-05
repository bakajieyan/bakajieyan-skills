#!/usr/bin/env node
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { writeActive } from "../hooks/lib/ship-run.mjs";
import { stateErrors } from "../hooks/lib/validate-state.mjs";

const USAGE = [
  "usage: state.mjs activate <run-id>",
  "       state.mjs set <state.json> <path=value>...   (value is JSON, a bare string, or @file.json)",
  "       state.mjs get <state.json> <path>",
  "       state.mjs pause <state.json> <awaiting.json>",
  "       state.mjs resume <state.json>",
  "       state.mjs unit-done <state.json> <unit-id>",
  "       state.mjs summary <state.json>",
].join("\n");
const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const [command, ...args] = process.argv.slice(2);

function fail(message) {
  console.error(message);
  process.exit(1);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
}

function save(path, state) {
  const errors = stateErrors(state);
  if (errors.length) fail(`refusing to write invalid state:\n${errors.join("\n")}`);
  const temp = `${path}.tmp`;
  writeFileSync(temp, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  renameSync(temp, path);
}

function keys(path) {
  const parts = path.split(".");
  if (!path || parts.some((part) => !part || UNSAFE_KEYS.has(part))) throw new Error(`invalid path: ${path}`);
  return parts;
}

function parseValue(raw) {
  if (raw.startsWith("@")) return readJson(resolve(raw.slice(1)));
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function getPath(state, path) {
  return keys(path).reduce((node, key) => (node == null ? undefined : node[key]), state);
}

function setPath(state, path, value) {
  const parts = keys(path);
  let node = state;
  for (const key of parts.slice(0, -1)) {
    if (node[key] === undefined) node[key] = {};
    if (typeof node[key] !== "object" || node[key] === null) throw new Error(`cannot set below a scalar at ${path}`);
    node = node[key];
  }
  node[parts.at(-1)] = value;
}

function edit(path, mutate) {
  const before = readJson(path);
  const next = structuredClone(before);
  mutate(next);
  const { updated_at: _a, ...left } = before;
  const { updated_at: _b, ...right } = next;
  const changed = JSON.stringify(left) !== JSON.stringify(right);
  if (changed) {
    next.updated_at = new Date().toISOString();
    save(path, next);
  }
  return { state: changed ? next : before, changed };
}

function ready(state, id) {
  const unit = state.units[id];
  return unit.status === "pending" &&
    (unit.depends_on || []).every((dependency) => state.done_units.includes(dependency));
}

function markUnitDone(state, id) {
  const unit = state.units?.[id];
  if (!unit) throw new Error(`unknown unit ${id}`);
  Object.assign(unit, { status: "done", execute_run_id: null, started_at: null, lease_until: null });
  if (!state.done_units.includes(id)) state.done_units.push(id);
  state.frontier = state.frontier.filter((unitId) => unitId !== id);
  for (const unitId of Object.keys(state.units)) {
    if (!state.frontier.includes(unitId) && ready(state, unitId)) state.frontier.push(unitId);
  }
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

function report(result, extra = {}) {
  console.log(JSON.stringify({ ...extra, changed: result.changed, ...summarize(result.state) }));
}

try {
  if (command === "activate" && args.length === 1) {
    writeActive(process.cwd(), args[0]);
    console.log(`ACTIVE -> ${args[0]}`);
  } else if (command === "set" && args.length >= 2) {
    const assignments = args.slice(1).map((pair) => {
      const at = pair.indexOf("=");
      if (at < 1) throw new Error(`expected path=value, got: ${pair}`);
      return [pair.slice(0, at), parseValue(pair.slice(at + 1))];
    });
    const result = edit(resolve(args[0]), (state) => {
      for (const [path, value] of assignments) setPath(state, path, value);
    });
    report(result, { set: assignments.map(([path]) => path) });
  } else if (command === "get" && args.length === 2) {
    console.log(JSON.stringify(getPath(readJson(resolve(args[0])), args[1]) ?? null));
  } else if (command === "pause" && args.length === 2) {
    const awaiting = readJson(resolve(args[1]));
    const result = edit(resolve(args[0]), (state) => {
      const askedAt = state.status === "awaiting-human" ? state.awaiting_human?.asked_at : undefined;
      state.status = "awaiting-human";
      state.awaiting_human = { asked_at: askedAt ?? new Date().toISOString(), ...awaiting };
    });
    report(result, { paused: true });
  } else if (command === "resume" && args.length === 1) {
    const result = edit(resolve(args[0]), (state) => {
      state.status = "in-progress";
      state.awaiting_human = null;
    });
    report(result, { resumed: true });
  } else if (command === "unit-done" && args.length === 2) {
    report(edit(resolve(args[0]), (state) => markUnitDone(state, args[1])), { unit: args[1] });
  } else if (command === "summary" && args.length === 1) {
    console.log(JSON.stringify(summarize(readJson(resolve(args[0])))));
  } else {
    fail(USAGE);
  }
} catch (error) {
  fail(error.message);
}
