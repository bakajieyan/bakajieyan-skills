#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, mkdirSync, writeFileSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import Ajv from "ajv";
import { parse as parseYaml } from "yaml";
import { stateErrors } from "../hooks/lib/validate-state.mjs";

const [mode, rootArg = ".", stateArg] = process.argv.slice(2);
const root = resolve(rootArg);
const preset = fileURLToPath(new URL("../references/ship/init/ci/", import.meta.url));
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const ajv = new Ajv({ allErrors: true });

function assertSchema(schema, value, label) {
  const validate = ajv.compile(schema);
  if (!validate(value)) throw new Error(`${label}: ${ajv.errorsText(validate.errors)}`);
}

function revision() {
  if (process.env.SHIP_REVISION) return process.env.SHIP_REVISION;
  const result = spawnSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : null;
}

function patchId(base) {
  if (process.env.SHIP_PATCH_ID) return process.env.SHIP_PATCH_ID;
  const diff = spawnSync("git", ["diff", `${base}...HEAD`], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (diff.status !== 0 || !diff.stdout) return null;
  const id = spawnSync("git", ["patch-id", "--stable"], { cwd: root, encoding: "utf8", input: diff.stdout });
  return id.status === 0 ? id.stdout.trim().split(/\s+/)[0] || null : null;
}

function validateVerdict(verdict, sha, base) {
  if (verdict.result === "FAIL") throw new Error("independent verdict failed");
  if (verdict.authors.includes(verdict.verifier)) throw new Error("verdict must come from an independent verifier, not an author");
  localFile(verdict.live_evidence);
  if (verdict.revision !== sha && patchId(base) !== verdict.patch_id) {
    throw new Error("verdict patch no longer matches the head; re-verify");
  }
}

function validateModel(run) {
  const report = readJson(join(run.dir, "verification", "report.json"));
  assertSchema(readJson(join(preset, "..", "..", "verification.schema.json")), report, "verification report");
  if (report.level !== run.state.verification_level) throw new Error("verification report level disagrees with state");
  if (report.audit.authors.includes(report.audit.auditor)) {
    throw new Error("model audit must come from an independent auditor, not a model author");
  }
  localFile(report.model_path);
  for (const item of [...report.checks, ...report.mutations]) localFile(item.evidence);
  for (const counterexample of report.counterexamples) localFile(counterexample.trace);
  if (run.state.gates.model_waived === true) {
    if (!report.waiver) throw new Error("model waiver needs approval evidence in the verification report");
    return;
  }
  const open = [];
  if (report.audit.verdict !== "GO" || report.audit.block) open.push("model audit is not GO");
  if (report.counterexamples.some((item) => item.disposition === "open" || item.disposition === "waived")) {
    open.push("unresolved counterexamples");
  }
  if (report.checks.some((check) => check.result !== "passed")) open.push("failed or unrun model checks");
  if (report.traceability.some((row) => row.status !== "passed")) open.push("invariant tests not passed");
  const invariants = new Set(report.traceability.map((row) => row.invariant));
  if (report.invariants.some((invariant) => !invariants.has(invariant.id))) open.push("invariants without a proving test");
  if (report.level === "formal") {
    if (!report.checks.some((check) => check.tool !== "property_test")) open.push("formal level needs a TLC or Alloy check");
    if (!report.mutations.length || report.mutations.some((mutation) => !mutation.detected)) {
      open.push("specification mutants not all detected");
    }
  }
  if (open.length) throw new Error(`model verification incomplete: ${open.join("; ")}`);
}

function localFile(file) {
  const target = resolve(root, file);
  const rel = relative(realpathSync(root), realpathSync(target));
  if (rel.startsWith("..") || isAbsolute(rel)) throw new Error(`evidence escapes repository: ${file}`);
  if (!statSync(target).isFile()) throw new Error(`evidence must be a file: ${file}`);
  return target;
}

function loadRun() {
  if (stateArg) {
    const target = localFile(stateArg);
    return { state: readJson(target), dir: dirname(target) };
  }
  const pointer = join(root, ".runs", "ship", "ACTIVE");
  if (!existsSync(pointer)) {
    if (process.env.SHIP_REQUIRE_RUN === "1") throw new Error("required ACTIVE run is missing");
    console.log("not-applicable: no active run; no governance approval was granted");
    return null;
  }
  const id = readFileSync(pointer, "utf8").trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)) throw new Error("invalid ACTIVE run ID");
  const target = localFile(join(".runs", "ship", id, "state.json"));
  return { state: readJson(target), dir: dirname(target) };
}

function validateGovernance() {
  const run = loadRun();
  if (!run) return;
  const errors = stateErrors(run.state);
  if (errors.length) throw new Error(`invalid state: ${errors.join("; ")}`);
  if (relative(root, run.dir).replaceAll("\\", "/") !== run.state.run_dir) {
    throw new Error("selected state path and run_dir disagree");
  }
  const sha = revision();
  if (!sha) throw new Error("revision required for governance evidence");
  const governance = join(run.dir, "governance");
  if (!existsSync(governance)) throw new Error("required governance evidence directory is missing");
  const context = readJson(join(governance, "context.json"));
  assertSchema(readJson(join(preset, "context.schema.json")), context, "policy context");
  if (context.risk !== run.state.risk) throw new Error("policy context risk disagrees with state");
  const flags = new Set(run.state.change_flags || []);
  for (const [flag, key] of [
    ["api", "api_contract_changed"], ["webhook", "webhook_changed"],
    ["tenancy", "tenant_boundary_touched"], ["lifecycle", "data_lifecycle_changed"],
    ["ai", "ai_retrieval_changed"],
  ]) {
    if (flags.has(flag) && !context[key]) throw new Error(`policy context contradicts ${flag} change flag`);
  }
  const evidenceSchema = readJson(join(preset, "agent-result.schema.json"));
  const controls = new Set();
  let count = 0;
  for (const entry of readdirSync(governance)) {
    if (!entry.endsWith(".json") || entry === "context.json") continue;
    const evidence = readJson(join(governance, entry));
    assertSchema(evidenceSchema, evidence, entry);
    if (evidence.commit !== sha) throw new Error(`${entry}: stale or missing commit evidence`);
    if (evidence.status === "failed" || evidence.requires?.length ||
        evidence.findings.some((finding) => ["critical", "high", "med"].includes(finding.severity))) {
      throw new Error(`${entry}: unresolved findings or requirements`);
    }
    for (const control of evidence.controls || []) {
      localFile(control.evidence);
      if (evidence.status === "passed") controls.add(control.id);
    }
    count += 1;
  }
  if (!count) throw new Error("required governance evidence is empty");
  const { policies } = parseYaml(readFileSync(join(preset, "policies.yaml"), "utf8"));
  for (const policy of policies) {
    const applies = Object.entries(policy.when).every(([key, expected]) =>
      Array.isArray(expected) ? expected.includes(context[key]) : context[key] === expected);
    if (!applies) continue;
    const missing = policy.requires.filter((id) => !controls.has(id));
    if (missing.length) throw new Error(`${policy.id}: missing proven controls: ${missing.join(", ")}`);
  }
  if (run.state.status === "complete" || process.env.SHIP_REQUIRE_VERIFICATION === "1") {
    const tests = readJson(join(run.dir, "tests.json"));
    assertSchema(readJson(join(preset, "..", "..", "tests.schema.json")), tests, "verification");
    if (tests.revision !== sha || tests.green !== true || tests.gaps.length ||
        tests.checks.some((check) => check.exit_code !== 0 || check.result !== "passed") ||
        tests.acceptance.some((criterion) => criterion.status !== "passed")) {
      throw new Error("verification is stale, failed or incomplete");
    }
    for (const item of [...tests.checks, ...tests.acceptance]) localFile(item.evidence);
    validateVerdict(tests.verdict, sha, run.state.base_ref);
    if (run.state.verification_level !== "standard") validateModel(run);
  }
  console.log(`governance: schema, revision and applicable policy controls passed (${count} receipts)`);
}

function executeChecks() {
  const configPath = join(root, "ship-ci.json");
  if (!existsSync(configPath)) throw new Error("ship-ci.json required: configure actual commands, not test-directory probes");
  const config = readJson(configPath);
  assertSchema(readJson(join(preset, "checks.schema.json")), config, "ship-ci.json");
  const required = mode === "contract" ? ["api_contract"] :
    mode === "security" ? ["secret_scan", "dependency_audit", "static_analysis"] :
      ["format", "lint", "types", "unit", "integration", "build", "secret_scan", "dependency_audit", "static_analysis"];
  const checks = config.checks.filter((check) => mode === "checks" || required.includes(check.kind));
  const exclusions = config.not_applicable || [];
  for (const kind of required) {
    if (!checks.some((check) => check.kind === kind) && !exclusions.some((item) => item.kind === kind)) {
      throw new Error(`required ${kind} command is missing in ship-ci.json`);
    }
  }
  if (new Set(config.checks.map((check) => check.id)).size !== config.checks.length) {
    throw new Error("duplicate check IDs in ship-ci.json");
  }
  for (const exclusion of exclusions) {
    if (checks.some((check) => check.kind === exclusion.kind)) {
      throw new Error(`contradictory not-applicable and command for ${exclusion.kind}`);
    }
  }
  const receipt = {
    mode, revision: revision(), timestamp: new Date().toISOString(), green: false,
    checks: [], not_applicable: exclusions.filter((item) => required.includes(item.kind)),
  };
  for (const check of checks) {
    const [command, ...args] = check.command;
    const result = spawnSync(command, args, {
      cwd: root, encoding: "utf8", timeout: check.timeout_ms || 300_000,
      maxBuffer: 8 * 1024 * 1024, shell: false,
    });
    const record = {
      id: check.id, kind: check.kind, command: check.command, cwd: root,
      exit_code: result.status, result: result.status === 0 && !result.error ? "passed" : "failed",
      timestamp: new Date().toISOString(),
    };
    if (result.error) record.error = result.error.message;
    receipt.checks.push(record);
    console.log(`${check.id}: ${record.result} (exit ${result.status})`);
  }
  receipt.green = !!receipt.revision && receipt.checks.every((check) => check.result === "passed");
  const destination = join(root, ".ship-ci-results");
  mkdirSync(destination, { recursive: true });
  writeFileSync(join(destination, `${mode}.json`), JSON.stringify(receipt, null, 2) + "\n");
  if (!receipt.green) throw new Error("checks failed or revision missing; inspect .ship-ci-results receipt");
}

try {
  if (mode === "validate" || mode === "compliance") validateGovernance();
  else if (["checks", "security", "contract"].includes(mode)) executeChecks();
  else throw new Error("usage: ci.mjs checks|security|contract|validate|compliance [repo-root] [state-path]");
} catch (error) {
  console.error(`ship CI: ${error.message}`);
  process.exitCode = 1;
}
