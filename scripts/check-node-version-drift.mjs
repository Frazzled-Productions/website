#!/usr/bin/env node
// Fails if anything in the repo contradicts .nvmrc, which is the home of record for the
// required Node major (see AGENTS.md). Run locally with `npm run check:node-version`, and
// in CI before the install step. Must keep zero npm dependencies because CI runs it before `npm ci`.
//
// This exists because issue #14: the major used to live only as a `node-version: '20'`
// literal inside a CI step, so nothing stated what the repo actually wanted and CI could
// silently validate a different runtime from the one production built with.

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Strips an unquoted YAML inline comment and matching outer quotes from a scalar value. */
function parseYamlScalar(raw) {
  let value = raw.trim();
  if (value.startsWith("'") || value.startsWith('"')) {
    const quote = value[0];
    const end = value.indexOf(quote, 1);
    if (end !== -1) {
      return value.slice(1, end).trim();
    }
  }
  const commentIndex = value.indexOf("#");
  if (commentIndex !== -1) {
    value = value.slice(0, commentIndex).trim();
  }
  return value;
}

/**
 * Checks one GitHub Actions workflow file for Node version drift:
 *   1. Any `node-version:` occurrence (comments included, matching existing repo contract).
 *   2. Any live `node-version-file:` pointing anywhere other than `.nvmrc`.
 *   3. Any live `actions/setup-node` step that omits `node-version-file: .nvmrc`.
 */
export function checkWorkflowNodeVersion(filePath, content) {
  const errors = [];
  const lines = content.split("\n");

  let stepIndent = null;
  let setupNodeLine = null;
  let hasValidNodeVersionFile = false;
  let hasStepNodeError = false;

  const flushStep = () => {
    if (setupNodeLine !== null && !hasValidNodeVersionFile && !hasStepNodeError) {
      errors.push(
        `${filePath}:${setupNodeLine} uses actions/setup-node without "node-version-file: .nvmrc".`,
      );
    }
    stepIndent = null;
    setupNodeLine = null;
    hasValidNodeVersionFile = false;
    hasStepNodeError = false;
  };

  lines.forEach((line, index) => {
    const lineNo = index + 1;
    const trimmed = line.trim();
    const isComment = trimmed.startsWith("#");
    const indent = line.length - line.trimStart().length;

    const listMatch = !isComment ? /^(\s*)-\s+(.*)$/.exec(line) : null;
    if (stepIndent !== null && trimmed !== "" && !isComment) {
      if (indent < stepIndent || (listMatch && indent <= stepIndent)) {
        flushStep();
      }
    }

    if (listMatch && stepIndent === null) {
      stepIndent = listMatch[1].length;
    }

    if (line.includes("node-version:")) {
      errors.push(
        `${filePath}:${lineNo} hardcodes a node-version literal; use "node-version-file: .nvmrc" instead.`,
      );
      if (stepIndent !== null) hasStepNodeError = true;
    }

    if (isComment || trimmed === "") return;

    const effective = listMatch ? listMatch[2] : trimmed;

    const usesMatch = /^uses:\s*(.+)$/.exec(effective);
    if (usesMatch) {
      const target = parseYamlScalar(usesMatch[1]);
      if (/^actions\/setup-node(?:@|\s|$)/.test(target)) {
        setupNodeLine = lineNo;
      }
    }

    const fileMatch = /^node-version-file:\s*(.*)$/.exec(effective);
    if (fileMatch) {
      const target = parseYamlScalar(fileMatch[1]);
      if (target === ".nvmrc") {
        if (stepIndent !== null) hasValidNodeVersionFile = true;
      } else {
        errors.push(
          `${filePath}:${lineNo} uses node-version-file ${JSON.stringify(target)}; use "node-version-file: .nvmrc" instead.`,
        );
        if (stepIndent !== null) hasStepNodeError = true;
      }
    }
  });

  flushStep();
  return errors;
}

function main() {
  const nvmrc = readFileSync(".nvmrc", "utf8").trim();
  if (!/^\d+$/.test(nvmrc)) {
    console.error(`.nvmrc must hold a bare major version, found "${nvmrc}".`);
    process.exit(1);
  }

  const errors = [];

  // npm warns on a local mismatch with engines.node (and Vercel picked its build runtime from
  // it while it hosted the site), so package.json has to restate .nvmrc exactly.
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  const engines = pkg.engines?.node;
  if (engines !== `${nvmrc}.x`) {
    errors.push(
      `package.json engines.node is ${JSON.stringify(engines)}, expected "${nvmrc}.x" to match .nvmrc.`,
    );
  }

  // @types/node majors track Node majors, so type-checking against a different one describes
  // a runtime this repo does not run.
  const nodeTypes = pkg.devDependencies?.["@types/node"];
  if (nodeTypes !== `^${nvmrc}`) {
    errors.push(
      `package.json devDependencies["@types/node"] is ${JSON.stringify(nodeTypes)}, expected "^${nvmrc}" to match .nvmrc.`,
    );
  }

  // Workflows must derive the major from .nvmrc rather than repeat it or omit it.
  const workflowDir = join(".github", "workflows");
  for (const file of readdirSync(workflowDir)) {
    if (!file.endsWith(".yml") && !file.endsWith(".yaml")) continue;
    const path = join(workflowDir, file);
    errors.push(...checkWorkflowNodeVersion(path, readFileSync(path, "utf8")));
  }

  // The README is where someone cloning the repo looks first, so it must not disagree either.
  const readmeMajors = [
    ...readFileSync("README.md", "utf8").matchAll(/Node\.js (\d+)/g),
  ].map((match) => match[1]);
  if (readmeMajors.length === 0) {
    errors.push('README.md does not state the required major (expected prose reading "Node.js <major>").');
  }
  for (const major of readmeMajors) {
    if (major !== nvmrc) {
      errors.push(`README.md says Node.js ${major}, expected ${nvmrc} to match .nvmrc.`);
    }
  }

  if (errors.length > 0) {
    console.error("Node version drift detected:");
    for (const error of errors) console.error(`  - ${error}`);
    console.error(".nvmrc is the home of record, so change the files listed above to agree with it.");
    process.exit(1);
  }

  console.log(`Node major ${nvmrc} is stated consistently in .nvmrc, package.json, the workflows and README.md.`);
}

const isDirectRun =
  process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  main();
}
