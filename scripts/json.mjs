#!/usr/bin/env node
import { existsSync, mkdirSync } from "node:fs";
import { basename, dirname, resolve, sep } from "node:path";
import Ajv from "ajv";
import { stateErrors } from "../hooks/lib/validate-state.mjs";
import {
  getPath, parseAssignments, readJson, sameJson, setPath, writeJsonAtomic,
} from "./lib/json-edit.mjs";

const USAGE = [
  "usage: json.mjs set <run-file.json> <path=value>...   (value is JSON, a bare string, or @file.json)",
  "       json.mjs put <run-file.json> <source.json>",
  "       json.mjs get <run-file.json> <path>",
  "Only files under .runs/ship/ are accepted.",
].join("\n");
const references = new URL("../references/ship/", import.meta.url);
const ajv = new Ajv({ allErrors: true });
const compiled = new Map();

function fail(message) {
  console.error(message);
  process.exit(1);
}

function runRelative(path) {
  const marker = `${sep}.runs${sep}ship${sep}`;
  const at = path.lastIndexOf(marker);
  if (at < 0) throw new Error(`refusing a file outside .runs/ship/: ${path}`);
  return path.slice(at + marker.length).split(sep).slice(1).join("/");
}

function schemaFor(relative) {
  if (relative === "tests.json") return "tests.schema.json";
  if (relative === "verification/report.json") return "verification.schema.json";
  if (relative === "governance/context.json") return "init/ci/context.schema.json";
  if (/^governance\/[^/]+\.json$/.test(relative)) return "init/ci/agent-result.schema.json";
  return null;
}

function errorsFor(relative, value) {
  if (relative === "state.json") return stateErrors(value);
  const schema = schemaFor(relative);
  if (!schema) return value !== null && typeof value === "object" ? [] : ["root must be an object or array"];
  if (!compiled.has(schema)) compiled.set(schema, ajv.compile(readJson(new URL(schema, references))));
  const validate = compiled.get(schema);
  return validate(value) ? [] : validate.errors.map((error) => `${error.instancePath || "/"} ${error.message}`);
}

function write(path, before, next) {
  const relative = runRelative(path);
  if (before !== undefined && sameJson(before, next)) return false;
  const errors = errorsFor(relative, next);
  if (errors.length) throw new Error(`refusing to write invalid ${relative}:\n${errors.join("\n")}`);
  mkdirSync(dirname(path), { recursive: true });
  writeJsonAtomic(path, next);
  return true;
}

const [command, file, ...args] = process.argv.slice(2);
try {
  const path = file && resolve(file);
  if (path) runRelative(path);
  if (command === "set" && path && args.length) {
    const before = existsSync(path) ? readJson(path) : undefined;
    const next = structuredClone(before ?? {});
    const assignments = parseAssignments(args);
    for (const [key, value] of assignments) setPath(next, key, value);
    const changed = write(path, before, next);
    console.log(JSON.stringify({ file: basename(path), set: assignments.map(([key]) => key), changed }));
  } else if (command === "put" && path && args.length === 1) {
    const before = existsSync(path) ? readJson(path) : undefined;
    const changed = write(path, before, readJson(resolve(args[0])));
    console.log(JSON.stringify({ file: basename(path), changed }));
  } else if (command === "get" && path && args.length === 1) {
    console.log(JSON.stringify(getPath(readJson(path), args[0]) ?? null));
  } else {
    fail(USAGE);
  }
} catch (error) {
  fail(error.message);
}
