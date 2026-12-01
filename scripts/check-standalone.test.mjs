import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

test("bundle validation works outside the consuming repository", () => {
  const result = spawnSync(process.execPath, [
    fileURLToPath(new URL("./check-standalone.mjs", import.meta.url)),
  ], { cwd: tmpdir(), encoding: "utf8" });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /Standalone check passed/);
});

test("the public router self-check stays compatible with required approval gates", () => {
  const result = spawnSync(process.execPath, [
    fileURLToPath(new URL("../hooks/should_continue.mjs", import.meta.url)),
    "--self-check",
  ], { encoding: "utf8" });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});

test("example state uses declared top-level and gate keys", () => {
  const load = (name) => JSON.parse(readFileSync(
    new URL(`../references/ship/${name}`, import.meta.url), "utf8",
  ));
  const schema = load("state.schema.json");
  const example = load("state.example.json");
  for (const required of schema.required) assert.ok(Object.hasOwn(example, required), required);
  for (const key of Object.keys(example)) assert.ok(Object.hasOwn(schema.properties, key), key);
  for (const key of schema.properties.gates.required) assert.ok(Object.hasOwn(example.gates, key), key);
  for (const key of Object.keys(example.gates)) {
    assert.ok(Object.hasOwn(schema.properties.gates.properties, key), key);
  }
  assert.equal(example.pipeline_mode, "prd");
  assert.equal(example.prd_path, `${example.run_dir}/prd.md`);
  assert.equal(example.gates.prd_approved, false);
  assert.equal(example.gates.governance_pass, false);
});

test("standalone YAML files are parsed, not merely frontmatter", (t) => {
  const root = mkdtempSync(join(tmpdir(), "ship-yaml-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, "package.json"), '{"dependencies":{}}');
  writeFileSync(join(root, "broken.yaml"), "key: [unterminated\n");
  const result = spawnSync(process.execPath, [
    fileURLToPath(new URL("./check-standalone.mjs", import.meta.url)), root,
  ], { encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /broken.yaml: invalid YAML/);
});

test("phase guides are wired from the command", () => {
  const command = readFileSync(new URL("../commands/ship.md", import.meta.url), "utf8");
  for (const guide of ["engineering-checklist.md", "operations-checklist.md", "execute.md", "close.md", "artifacts.md", "upgrade.md"]) {
    assert.ok(command.includes(guide), guide);
  }
});

test("outside-source names and oversized markdown fail the check", (t) => {
  const root = mkdtempSync(join(tmpdir(), "ship-standalone-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, "package.json"), '{"dependencies":{}}');
  writeFileSync(join(root, "credit.md"), "Folded from the " + "p" + "stack plugin.\n");
  writeFileSync(join(root, "huge.md"), "x".repeat(24001));
  const result = spawnSync(process.execPath, [
    fileURLToPath(new URL("./check-standalone.mjs", import.meta.url)), root,
  ], { encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /credit.md: names an outside source/);
  assert.match(result.stderr, /huge.md: 24001 chars exceeds/);
});
