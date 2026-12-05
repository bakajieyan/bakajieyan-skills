import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./release-notes.mjs", import.meta.url));
const entry = "# Changelog\n\nIntro.\n\n## [1.1.0](link) (2026-12-05)\n\n\n### Features\n\n* **a:** add a ([abc](x))\n\n## [1.0.0](link) (2026-12-01)\n\n### Features\n\n* first\n";

function repo(t) {
  const dir = mkdtempSync(join(tmpdir(), "ship-notes-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" });
  const commit = (message) => execFileSync("git", ["commit", "-q", "--allow-empty", "-F", "-"], { cwd: dir, input: message });
  git("init", "-q", "-b", "main");
  git("config", "user.email", "test@example.com");
  git("config", "user.name", "test");
  git("config", "commit.gpgsign", "false");
  return { dir, git, commit };
}

function run(dir, ...args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: "utf8" });
}

function setup(t) {
  const { dir, git, commit } = repo(t);
  commit("feat: first\n\nHighlight: Released before the tag; must not appear.");
  git("tag", "v1.0.0");
  commit("feat(a): add a\n\nBody text.\n\nHighlight: **A.** Adds a.\nUpgrade: Update the bundle.");
  commit("fix(b): fix b\n\nBehavior-change: B now defaults to main.\nHighlight: **B.** Fixes b.\nHighlight: **C.** Then c.\nUpgrade: Update the bundle.");
  commit("chore(main): release 1.1.0");
  writeFileSync(join(dir, "CHANGELOG.md"), entry, "utf8");
  return dir;
}

test("writes trailer notes into the newest entry only, oldest first and deduplicated", (t) => {
  const dir = setup(t);
  const result = run(dir);
  assert.equal(result.status, 0, result.stderr);
  const text = readFileSync(join(dir, "CHANGELOG.md"), "utf8");
  const newest = text.slice(text.indexOf("## [1.1.0]"), text.indexOf("## [1.0.0]"));
  assert.match(newest, /\*\*Highlights\*\*\n\n- \*\*A\.\*\* Adds a\.\n- \*\*B\.\*\* Fixes b\.\n- \*\*C\.\*\* Then c\./);
  assert.match(newest, /\*\*Behavior changes\*\*\n\n- B now defaults to main\./);
  assert.equal(newest.match(/Update the bundle/g).length, 1);
  assert.ok(newest.indexOf("**Highlights**") < newest.indexOf("### Features"));
  assert.doesNotMatch(text, /must not appear/);
  assert.match(text.slice(text.indexOf("## [1.0.0]")), /^## \[1\.0\.0\]\(link\) \(2026-12-01\)\n\n### Features\n\n\* first\n$/);
});

test("re-running leaves the changelog unchanged", (t) => {
  const dir = setup(t);
  assert.equal(run(dir).status, 0);
  const once = readFileSync(join(dir, "CHANGELOG.md"), "utf8");
  const again = run(dir);
  assert.equal(JSON.parse(again.stdout).changed, false);
  assert.equal(readFileSync(join(dir, "CHANGELOG.md"), "utf8"), once);
});

test("no trailers means no block, and an earlier block is removed", (t) => {
  const dir = setup(t);
  assert.equal(run(dir).status, 0);
  const result = run(dir, "--from", "HEAD~1");
  assert.equal(result.status, 0, result.stderr);
  const text = readFileSync(join(dir, "CHANGELOG.md"), "utf8");
  assert.doesNotMatch(text, /release-notes:start|\*\*Highlights\*\*/);
  assert.match(text, /## \[1\.1\.0\]\(link\) \(2026-12-05\)\n\n+### Features/);
});
