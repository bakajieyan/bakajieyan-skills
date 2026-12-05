import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./trail.mjs", import.meta.url));

function append(file, ...cells) {
  return spawnSync(process.execPath, [cli, file, ...cells], { encoding: "utf8" });
}

test("should write a header once and keep every row on one tab-separated line", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "ship-trail-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "nested", "decisions.tsv");

  assert.equal(append(file, "plan", "picked\tshape A", "fewer\nowners", "design.json", "open").status, 0);
  assert.equal(append(file, "verify", "=HYPERLINK(1)", "-2+3", "@x", "+y").status, 0);

  const lines = readFileSync(file, "utf8").trimEnd().split("\n");
  assert.equal(lines[0], "ts\tphase\tdecision\twhy\tevidence\tresult");
  assert.equal(lines.length, 3);
  for (const line of lines) assert.equal(line.split("\t").length, 6);
  assert.match(lines[1], /^\d{4}-\d\d-\d\dT[^\t]+\tplan\tpicked shape A\tfewer owners\tdesign\.json\topen$/);
  assert.deepEqual(lines[2].split("\t").slice(2), ["'=HYPERLINK(1)", "'-2+3", "'@x", "'+y"]);
});

test("should not duplicate a row when the same command runs twice", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "ship-trail-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "decisions.tsv");
  const row = ["execute", "merged unit a", "green", "abc123", "done"];

  assert.equal(append(file, ...row).status, 0);
  assert.equal(append(file, ...row).status, 0);
  assert.equal(append(file, "execute", "merged unit b", "green", "def456", "done").status, 0);

  const lines = readFileSync(file, "utf8").trimEnd().split("\n");
  assert.equal(lines.length, 3);
});

test("should append a batch of rows from a file in one command", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "ship-trail-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "decisions.tsv");
  const rows = join(dir, "rows.json");
  writeFileSync(rows, `\uFEFF${JSON.stringify([
    ["review", "standards seat: M=4", "repros re-run", "agent abc", "logged"],
    ["review", "standards seat: M=4", "repros re-run", "agent abc", "logged"],
    ["prd", "revision 3; AC-3 \"hand-off\"", "reconcile", "prd.md", "done"],
  ])}`, "utf8");

  const result = append(file, "--rows", rows);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /appended 2 of 3/);
  const lines = readFileSync(file, "utf8").trimEnd().split("\n");
  assert.equal(lines.length, 3);
  assert.equal(lines[2].split("\t")[2], "revision 3; AC-3 \"hand-off\"");
});

test("should refuse a malformed batch", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "ship-trail-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const rows = join(dir, "rows.json");
  writeFileSync(rows, JSON.stringify([["review", "too few cells"]]), "utf8");
  assert.notEqual(append(join(dir, "decisions.tsv"), "--rows", rows).status, 0);
});

test("should refuse a row with missing cells", () => {
  const result = append(join(tmpdir(), "unused.tsv"), "plan", "only decision");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /usage/);
});
