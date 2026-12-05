import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./flow.mjs", import.meta.url));
const header = "ts\tphase\tdecision\twhy\tevidence\tresult";

function runDir(t, rows, extra = {}) {
  const dir = mkdtempSync(join(tmpdir(), "ship-flow-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, "decisions.tsv"), [header, ...rows.map((row) => row.join("\t"))].join("\n") + "\n");
  for (const [name, value] of Object.entries(extra)) writeFileSync(join(dir, name), JSON.stringify(value));
  return dir;
}

function flow(dir) {
  return spawnSync(process.execPath, [cli, dir], { encoding: "utf8" });
}

test("should derive lead time, human touches and decision wait when the trail has pauses and a release", (t) => {
  const dir = runDir(t, [
    ["2026-12-01T00:00:00.000Z", "start", "ship run", "new idea", "-", "open"],
    ["2026-12-01T00:10:00.000Z", "3", "[one-way] clarify round 1", "scope", "state.json", "awaiting-human"],
    ["2026-12-01T00:40:00.000Z", "3", "round 1 answers", "form", "state.json", "answered"],
    ["2026-12-01T01:00:00.000Z", "5", "[two-way] cache key shape", "recommended", "design.json", "provisional"],
    ["2026-12-01T02:00:00.000Z", "4", "[one-way] PRD approval", "gate", "prd.md", "awaiting-human"],
    ["2026-12-01T02:30:00.000Z", "4", "PRD approved", "form", "state.json", "answered"],
    ["2026-12-01T03:00:00.000Z", "11", "unit u1 merged to main", "verdict PASS", "abc123", "landed"],
    ["2026-12-01T04:00:00.000Z", "11", "unit u2 merged to main", "verdict PASS", "def456", "landed"],
    ["2026-12-01T05:00:00.000Z", "11", "deployed to production", "authorized", "release.json", "released"],
    ["2026-12-01T06:00:00.000Z", "11", "close", "done", "-", "complete"],
  ], {
    "state.json": { loops: { prd_review: { iteration: 1, max: 3 }, review_fix: { iteration: 2, max: 3 } }, done_units: ["u1", "u2"] },
    "baseline.json": { fast_loop: { command: "npm test -- unit", duration_ms: 4200 } },
  });

  const result = flow(dir);
  assert.equal(result.status, 0, result.stderr);
  const written = JSON.parse(readFileSync(join(dir, "flow.json"), "utf8"));
  assert.deepEqual(JSON.parse(result.stdout), written);
  assert.equal(written.lead_time_ms, 5 * 3600_000);
  assert.equal(written.landings, 2);
  assert.equal(written.first_landing_ms, 3 * 3600_000);
  assert.equal(written.elapsed_ms, 6 * 3600_000);
  assert.equal(written.human_touches, 2);
  assert.equal(written.pauses, 2);
  assert.equal(written.open_pauses, 0);
  assert.equal(written.decision_wait_ms, 60 * 60_000);
  assert.equal(written.human_wait_share, 0.167);
  assert.equal(written.provisional_decisions, 1);
  assert.equal(written.overturned_decisions, 0);
  assert.deepEqual(written.loops, { prd_review: 1, model_review: 0, review_fix: 2 });
  assert.equal(written.units_done, 2);
  assert.equal(written.fast_loop_ms, 4200);
});

test("should leave lead time null and count an open pause when the run has not released", (t) => {
  const dir = runDir(t, [
    ["2026-12-01T00:00:00.000Z", "start", "ship run", "idea", "-", "open"],
    ["2026-12-01T00:05:00.000Z", "3", "[two-way] naming", "recommended", "-", "provisional"],
    ["2026-12-01T00:06:00.000Z", "3", "naming changed by human", "form", "-", "overturned"],
    ["2026-12-01T00:10:00.000Z", "3", "[one-way] clarify round 1", "scope", "state.json", "awaiting-human"],
  ]);

  const result = flow(dir);
  assert.equal(result.status, 0, result.stderr);
  const written = JSON.parse(result.stdout);
  assert.equal(written.released_at, null);
  assert.equal(written.lead_time_ms, null);
  assert.equal(written.landings, 0);
  assert.equal(written.first_landing_ms, null);
  assert.equal(written.open_pauses, 1);
  assert.equal(written.decision_wait_ms, 0);
  assert.equal(written.overturned_decisions, 1);
  assert.equal(written.fast_loop_ms, null);
  assert.deepEqual(written.loops, { prd_review: 0, model_review: 0, review_fix: 0 });
});

test("should refuse a run without a trail or with a malformed row", (t) => {
  const empty = mkdtempSync(join(tmpdir(), "ship-flow-"));
  t.after(() => rmSync(empty, { recursive: true, force: true }));
  const missing = flow(empty);
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /decisions\.tsv/);

  const broken = runDir(t, [["not-a-time", "3", "x", "y", "z", "open"]]);
  const malformed = flow(broken);
  assert.notEqual(malformed.status, 0);
  assert.match(malformed.stderr, /line 2/);
});
