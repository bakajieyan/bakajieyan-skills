#!/usr/bin/env node
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

const HEADER = ["ts", "phase", "decision", "why", "evidence", "result"];
const USAGE = [
  "usage: trail.mjs <decisions.tsv> <phase> <decision> <why> <evidence> <result>",
  "       trail.mjs <decisions.tsv> --rows <rows.json>   (array of 5-cell arrays)",
].join("\n");
const [file, ...args] = process.argv.slice(2);

function fail() {
  console.error(USAGE);
  process.exit(1);
}

function readRows() {
  if (args.length === HEADER.length - 1) return [args];
  if (args.length !== 2 || args[0] !== "--rows") fail();
  const rows = JSON.parse(readFileSync(args[1], "utf8").replace(/^\uFEFF/, ""));
  if (!Array.isArray(rows) || !rows.every((row) => Array.isArray(row) && row.length === HEADER.length - 1)) fail();
  return rows;
}

const clean = (cell) => {
  const flat = String(cell).replace(/[\t\r\n]+/g, " ").trim();
  return /^[=+\-@]/.test(flat) ? `'${flat}` : flat;
};

if (!file) fail();
const rows = readRows();
mkdirSync(dirname(file), { recursive: true });
let last = existsSync(file) ? readFileSync(file, "utf8").trimEnd().split("\n").at(-1) : null;
let appended = 0;
for (const cells of rows) {
  const row = cells.map(clean).join("\t");
  if (last !== null && last.slice(last.indexOf("\t") + 1) === row) continue;
  const header = last === null ? `${HEADER.join("\t")}\n` : "";
  const line = `${new Date().toISOString()}\t${row}`;
  appendFileSync(file, `${header}${line}\n`, "utf8");
  last = line;
  appended += 1;
}
console.log(`trail: appended ${appended} of ${rows.length} row(s)`);
