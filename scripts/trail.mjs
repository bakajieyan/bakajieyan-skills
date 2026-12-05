#!/usr/bin/env node
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

const HEADER = ["ts", "phase", "decision", "why", "evidence", "result"];
const [file, ...cells] = process.argv.slice(2);

if (!file || cells.length !== HEADER.length - 1) {
  console.error("usage: trail.mjs <decisions.tsv> <phase> <decision> <why> <evidence> <result>");
  process.exit(1);
}

const clean = (cell) => {
  const flat = String(cell).replace(/[\t\r\n]+/g, " ").trim();
  return /^[=+\-@]/.test(flat) ? `'${flat}` : flat;
};

const row = cells.map(clean).join("\t");
mkdirSync(dirname(file), { recursive: true });
const exists = existsSync(file);
const last = exists ? readFileSync(file, "utf8").trimEnd().split("\n").at(-1) : "";
if (last.slice(last.indexOf("\t") + 1) === row) {
  console.log("trail: identical to the last row; not appended");
} else {
  const header = exists ? "" : `${HEADER.join("\t")}\n`;
  appendFileSync(file, `${header}${new Date().toISOString()}\t${row}\n`, "utf8");
}
