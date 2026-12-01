import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import Ajv from "ajv";
import { stateErrors } from "../hooks/lib/validate-state.mjs";

const root = process.argv[2] ? path.resolve(process.argv[2]) : fileURLToPath(new URL("../", import.meta.url));
const violations = [];
const cursorPath = "." + "cursor/";
const outsideSources = new RegExp(
  ["p" + "stack", "poc" + "ock", "lig" + "uori", "fow" + "ler", "chat" + "gpt\\.com",
    "mob" + "bin", "you" + "tube\\.com", "ui-ux-" + "pro-max"].join("|"), "i");
const maxMarkdownChars = 24000;
const files = walk(root);
const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const dependencies = new Set(Object.keys(manifest.dependencies || {}));
const ajv = new Ajv({ allErrors: true });

for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  const relativeFile = path.relative(root, file);

  if (content.includes(cursorPath)) {
    violations.push(`${relativeFile}: mentions an external Cursor path`);
  }
  const source = content.match(outsideSources)?.[0];
  if (source) violations.push(`${relativeFile}: names an outside source: ${source}`);
  if (/\.(md|mdc)$/.test(file) && content.length > maxMarkdownChars) {
    violations.push(`${relativeFile}: ${content.length} chars exceeds the ${maxMarkdownChars}-char context budget; split by phase`);
  }
  if (file.endsWith(".json") || file.endsWith(".json.skeleton")) {
    try {
      const value = JSON.parse(content);
      if (file.endsWith(".schema.json")) ajv.compile(value);
      if (path.basename(file) === "state.example.json") {
        violations.push(...stateErrors(value).map((error) => `${relativeFile}: ${error}`));
      }
    } catch (error) {
      violations.push(`${relativeFile}: invalid JSON: ${error.message}`);
    }
  }
  if (/\.(yml|yaml)$/.test(file)) {
    try { parseYaml(content, { uniqueKeys: true }); }
    catch (error) { violations.push(`${relativeFile}: invalid YAML: ${error.message}`); }
  }
  if ((relativeFile.startsWith(`agents${path.sep}`) && file.endsWith(".md")) ||
      path.basename(file) === "SKILL.md" || file.endsWith(".mdc")) {
    const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
    if (frontmatter) {
      try {
        const metadata = parseYaml(frontmatter, { uniqueKeys: true });
        if (typeof metadata.description !== "string" || !metadata.description.trim()) {
          violations.push(`${relativeFile}: description must be a nonempty string`);
        }
      } catch (error) {
        violations.push(`${relativeFile}: invalid frontmatter: ${error.message}`);
      }
    }
    if (!frontmatter || !/^description:\s*\S/m.test(frontmatter)) {
      violations.push(`${relativeFile}: missing frontmatter description`);
    }
    if (frontmatter && /^model:/m.test(frontmatter)) {
      violations.push(`${relativeFile}: host-specific model pin`);
    }
    if (frontmatter && !file.endsWith(".mdc")) {
      const expected = path.basename(file) === "SKILL.md"
        ? path.basename(path.dirname(file))
        : path.basename(file, ".md");
      if (!frontmatter.split(/\r?\n/).includes(`name: ${expected}`)) {
        violations.push(`${relativeFile}: frontmatter name must be ${expected}`);
      }
    }
  }

  if (/\.(md|mdc)$/.test(file)) {
    const markdown = content
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/```[\s\S]*?```/g, "")
      .replace(/`[^`\n]*`/g, "");
    for (const match of markdown.matchAll(/\]\(([^)]+)\)/g)) {
      const target = match[1].trim().split(/\s+/)[0].replace(/^<|>$/g, "").split("#")[0];
      if (!target || target.startsWith("#")) continue;
      if (/^(?:https?:|mailto:)/i.test(target)) continue;

      const resolved = path.resolve(path.dirname(file), target);
      if (!inside(root, resolved)) {
        violations.push(`${relativeFile}: link escapes ship/: ${target}`);
      } else if (!fs.existsSync(resolved)) {
        violations.push(`${relativeFile}: missing local link target: ${target}`);
      }
    }
  }

  if (/\.(mjs|js|ts)$/.test(file)) {
    const imports = content.matchAll(/^\s*(?:import|export)\s+(?:.+?\s+from\s+)?['"]([^'"]+)['"];?\s*$/gm);
    for (const match of imports) {
      const specifier = match[1];
      if (specifier.startsWith("node:")) continue;
      if (dependencies.has(specifier)) continue;
      if (!specifier.startsWith(".")) {
        violations.push(`${relativeFile}: non-local module import: ${specifier}`);
        continue;
      }

      const resolved = path.resolve(path.dirname(file), specifier);
      if (!inside(root, resolved)) {
        violations.push(`${relativeFile}: import escapes ship/: ${specifier}`);
      } else if (!fs.existsSync(resolved)) {
        violations.push(`${relativeFile}: missing local import: ${specifier}`);
      }
    }
  }
}

if (violations.length) {
  console.error(violations.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Standalone check passed for ${files.length} files.`);
}

function inside(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => !["node_modules", ".ship-ci-results", ".git"].includes(entry.name))
    .flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(entryPath) : [entryPath];
  });
}