#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const USAGE = "usage: release-notes.mjs [CHANGELOG.md] [--from <ref>]";
const START = "<!-- release-notes:start -->";
const END = "<!-- release-notes:end -->";
const LISTS = [
  ["Highlight", "Highlights"],
  ["Behavior-change", "Behavior changes"],
  ["Upgrade", "Upgrading"],
];

const args = process.argv.slice(2);
const fromAt = args.indexOf("--from");
const from = fromAt >= 0 ? args.splice(fromAt, 2)[1] : null;
if (fromAt >= 0 && !from) fail(USAGE);
if (args.length > 1) fail(USAGE);
const changelogPath = resolve(args[0] ?? "CHANGELOG.md");

function fail(message) {
  console.error(message);
  process.exit(1);
}

function git(...gitArgs) {
  return execFileSync("git", gitArgs, { encoding: "utf8" }).trim();
}

function previousTag() {
  try {
    return git("describe", "--tags", "--abbrev=0", "HEAD^");
  } catch {
    return null;
  }
}

function collect(range) {
  const notes = {};
  for (const [key] of LISTS) {
    const raw = git("log", "--reverse", range, `--format=%(trailers:key=${key},valueonly,separator=%x1e)%x1f`);
    const values = raw.split(/[\x1e\x1f]/).map((value) => value.replace(/\s+/g, " ").trim()).filter(Boolean);
    notes[key] = [...new Set(values)];
  }
  return notes;
}

function render(notes) {
  const lists = LISTS.filter(([key]) => notes[key].length)
    .map(([key, title]) => `**${title}**\n\n${notes[key].map((item) => `- ${item}`).join("\n")}`);
  return lists.length ? `${START}\n${lists.join("\n\n")}\n${END}` : "";
}

const tag = from ?? previousTag();
const notes = collect(tag ? `${tag}..HEAD` : "HEAD");
const block = render(notes);
const changelog = readFileSync(changelogPath, "utf8");
const eol = changelog.includes("\r\n") ? "\r\n" : "\n";
const text = changelog.replace(/\r\n/g, "\n");

const heading = text.match(/^## .*$/m);
if (!heading) fail(`no release heading in ${changelogPath}`);
const entryStart = heading.index + heading[0].length;
const nextHeading = text.slice(entryStart).search(/^## /m);
const entryEnd = nextHeading < 0 ? text.length : entryStart + nextHeading;
let entry = text.slice(entryStart, entryEnd);

const existing = new RegExp(`\\n*${START}[\\s\\S]*?${END}\\n*`);
entry = entry.replace(existing, "\n\n");
if (block) entry = `\n\n${block}\n${entry.replace(/^\n+/, "\n")}`;
const next = text.slice(0, entryStart) + entry + text.slice(entryEnd);

if (next === text) {
  console.log(JSON.stringify({ changed: false, from: tag }));
} else {
  writeFileSync(changelogPath, next.replace(/\n/g, eol), "utf8");
  console.log(JSON.stringify({
    changed: true, from: tag,
    ...Object.fromEntries(LISTS.map(([key]) => [key, notes[key].length])),
  }));
}
