#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [runDir] = process.argv.slice(2);
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

if (!runDir) fail("usage: flow.mjs <run_dir>");
const trailPath = join(runDir, "decisions.tsv");
if (!existsSync(trailPath)) fail(`missing ${trailPath}`);

const readJson = (name) => {
  const file = join(runDir, name);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
};

const rows = readFileSync(trailPath, "utf8").split(/\r?\n/).slice(1)
  .map((line, index) => ({ line, number: index + 2 }))
  .filter(({ line }) => line.trim())
  .map(({ line, number }) => {
    const cells = line.split("\t");
    const ts = Date.parse(cells[0]);
    if (cells.length !== 6 || Number.isNaN(ts)) fail(`${trailPath}: malformed row at line ${number}`);
    return { ts, result: cells[5].trim() };
  });
if (!rows.length) fail(`${trailPath}: no rows`);

const count = (result) => rows.filter((row) => row.result === result).length;
const openPauses = [];
let decisionWait = 0;
for (const row of rows) {
  if (row.result === "awaiting-human") openPauses.push(row.ts);
  if (row.result === "answered" && openPauses.length) decisionWait += row.ts - openPauses.shift();
}

const state = readJson("state.json");
const baseline = readJson("baseline.json");
const startedAt = rows[0].ts;
const endedAt = rows.at(-1).ts;
const released = rows.find((row) => row.result === "released");
const firstLanding = rows.find((row) => row.result === "landed");
const elapsed = endedAt - startedAt;
const iteration = (name) => state.loops?.[name]?.iteration ?? 0;

const flow = {
  started_at: new Date(startedAt).toISOString(),
  ended_at: new Date(endedAt).toISOString(),
  elapsed_ms: elapsed,
  released_at: released ? new Date(released.ts).toISOString() : null,
  lead_time_ms: released ? released.ts - startedAt : null,
  landings: count("landed"),
  first_landing_ms: firstLanding ? firstLanding.ts - startedAt : null,
  human_touches: count("answered"),
  pauses: count("awaiting-human"),
  open_pauses: openPauses.length,
  decision_wait_ms: decisionWait,
  human_wait_share: elapsed ? Math.round((decisionWait / elapsed) * 1000) / 1000 : 0,
  provisional_decisions: count("provisional"),
  overturned_decisions: count("overturned"),
  loops: { prd_review: iteration("prd_review"), model_review: iteration("model_review"), review_fix: iteration("review_fix") },
  units_done: state.done_units?.length ?? 0,
  fast_loop_ms: baseline.fast_loop?.duration_ms ?? null,
};

writeFileSync(join(runDir, "flow.json"), `${JSON.stringify(flow, null, 2)}\n`, "utf8");
console.log(JSON.stringify(flow, null, 2));
