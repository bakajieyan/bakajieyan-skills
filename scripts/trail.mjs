#!/usr/bin/env node
import { appendFileSync, existsSync, mkdirSync } from "node:fs";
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

mkdirSync(dirname(file), { recursive: true });
const header = existsSync(file) ? "" : `${HEADER.join("\t")}\n`;
appendFileSync(file, `${header}${[new Date().toISOString(), ...cells.map(clean)].join("\t")}\n`, "utf8");
