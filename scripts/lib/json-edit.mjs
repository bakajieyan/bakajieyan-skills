import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
}

export function writeJsonAtomic(path, value) {
  const temp = `${path}.tmp`;
  writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  renameSync(temp, path);
}

function keys(path) {
  const parts = path.split(".");
  if (!path || parts.some((part) => !part || UNSAFE_KEYS.has(part))) throw new Error(`invalid path: ${path}`);
  return parts;
}

export function parseValue(raw) {
  if (raw.startsWith("@")) return readJson(resolve(raw.slice(1)));
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

export function parseAssignments(pairs) {
  return pairs.map((pair) => {
    const at = pair.indexOf("=");
    if (at < 1) throw new Error(`expected path=value, got: ${pair}`);
    return [pair.slice(0, at), parseValue(pair.slice(at + 1))];
  });
}

export function getPath(value, path) {
  return keys(path).reduce((node, key) => (node == null ? undefined : node[key]), value);
}

export function setPath(value, path, next) {
  const parts = keys(path);
  let node = value;
  for (const key of parts.slice(0, -1)) {
    if (node[key] === undefined) node[key] = {};
    if (typeof node[key] !== "object" || node[key] === null) throw new Error(`cannot set below a scalar at ${path}`);
    node = node[key];
  }
  node[parts.at(-1)] = next;
}

export function sameJson(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}
