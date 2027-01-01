#!/usr/bin/env node
// Fails if anything in the repo contradicts .nvmrc, which is the home of record for the
// required Node major (see AGENTS.md). Run locally with `npm run check:node-version`, and
// in CI right after `npm ci` so workflows are parsed with the `yaml` package.
//
// This exists because issue #14: the major used to live only as a `node-version: '20'`
// literal inside a CI step, so nothing stated what the repo actually wanted and CI could
// silently validate a different runtime from the one production built with.

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isAlias, isMap, isScalar, isSeq, LineCounter, parseDocument } from "yaml";

function isSetupNodeUses(value) {
  return typeof value === "string" && /^actions\/setup-node(?:@|\s|$)/i.test(value.trim());
}

/**
 * Checks one GitHub Actions workflow file for Node version drift using YAML 1.2 AST parsing:
 *   1. Any `node-version:` line (comments included, matching existing repo contract) or any
 *      step/job `with` key equal to `node-version` (including quoted keys).
 *   2. Any step/job `with.node-version-file` pointing anywhere other than `.nvmrc`.
 *   3. Any `actions/setup-node` step in `jobs.<id>.steps[]` (or top-level / `runs.steps[]`)
 *      whose `with` inputs omit `node-version-file: .nvmrc`.
 */
export function checkWorkflowNodeVersion(filePath, content) {
  const errors = [];
  const literalLines = new Set();

  content.split("\n").forEach((line, index) => {
    const lineNo = index + 1;
    if (line.includes("node-version:")) {
      literalLines.add(lineNo);
      errors.push(
        `${filePath}:${lineNo} hardcodes a node-version literal; use "node-version-file: .nvmrc" instead.`,
      );
    }
  });

  const lineCounter = new LineCounter();
  const doc = parseDocument(content, { lineCounter });

  if (doc.errors.length > 0 && literalLines.size === 0) {
    const first = doc.errors[0];
    const pos = Array.isArray(first.pos) ? first.pos[0] : 0;
    const lineNo = lineCounter.linePos(pos).line;
    errors.push(`${filePath}:${lineNo} could not be parsed as YAML: ${first.message}`);
    return errors;
  }

  function unwrap(node, seen = new Set()) {
    let cur = node;
    while (isAlias(cur)) {
      if (seen.has(cur)) return null;
      seen.add(cur);
      cur = cur.resolve(doc);
    }
    return cur ?? null;
  }

  function lineOf(node, fallback = 1) {
    const start = node?.range?.[0];
    return typeof start === "number" ? lineCounter.linePos(start).line : fallback;
  }

  function getMapPairs(mapNode) {
    return mapNode.items.map((pair) => {
      const resolvedKey = unwrap(pair.key);
      return {
        key: isScalar(resolvedKey) ? String(resolvedKey.value) : null,
        keyLine: lineOf(pair.key, lineOf(mapNode)),
        value: unwrap(pair.value),
      };
    });
  }

  function checkWithMap(withNode) {
    let hasValidNodeVersionFile = false;
    let hasStepNodeError = false;
    if (!isMap(withNode)) return { hasValidNodeVersionFile, hasStepNodeError };

    for (const input of getMapPairs(withNode)) {
      const inputKey = input.key?.toLowerCase();
      if (inputKey === "node-version") {
        if (!literalLines.has(input.keyLine)) {
          literalLines.add(input.keyLine);
          errors.push(
            `${filePath}:${input.keyLine} hardcodes a node-version literal; use "node-version-file: .nvmrc" instead.`,
          );
        }
        hasStepNodeError = true;
      }
      if (inputKey === "node-version-file") {
        const val =
          isScalar(input.value) && input.value.value !== null && input.value.value !== undefined
            ? String(input.value.value)
            : "";
        if (val === ".nvmrc") {
          hasValidNodeVersionFile = true;
        } else {
          errors.push(
            `${filePath}:${input.keyLine} uses node-version-file ${JSON.stringify(val)}; use "node-version-file: .nvmrc" instead.`,
          );
          hasStepNodeError = true;
        }
      }
    }

    return { hasValidNodeVersionFile, hasStepNodeError };
  }

  function checkStepsSeq(stepsNode) {
    if (!isSeq(stepsNode)) return;
    for (const rawStep of stepsNode.items) {
      const step = unwrap(rawStep);
      if (!isMap(step)) continue;

      let usesPair = null;
      let withPair = null;
      for (const pair of getMapPairs(step)) {
        if (pair.key === "uses") usesPair = pair;
        if (pair.key === "with") withPair = pair;
      }

      const isSetupNode =
        usesPair !== null && isScalar(usesPair.value) && isSetupNodeUses(usesPair.value.value);

      const { hasValidNodeVersionFile, hasStepNodeError } = withPair
        ? checkWithMap(withPair.value)
        : { hasValidNodeVersionFile: false, hasStepNodeError: false };

      if (isSetupNode && !hasValidNodeVersionFile && !hasStepNodeError) {
        if (!literalLines.has(usesPair.keyLine)) {
          errors.push(
            `${filePath}:${usesPair.keyLine} uses actions/setup-node without "node-version-file: .nvmrc".`,
          );
        }
      }
    }
  }

  const root = unwrap(doc.contents);
  if (isMap(root)) {
    for (const top of getMapPairs(root)) {
      if (top.key === "steps") {
        checkStepsSeq(top.value);
      } else if (top.key === "runs" && isMap(top.value)) {
        for (const runPair of getMapPairs(top.value)) {
          if (runPair.key === "steps") checkStepsSeq(runPair.value);
        }
      } else if (top.key === "jobs" && isMap(top.value)) {
        for (const jobPair of getMapPairs(top.value)) {
          if (!isMap(jobPair.value)) continue;
          for (const field of getMapPairs(jobPair.value)) {
            if (field.key === "steps") checkStepsSeq(field.value);
            if (field.key === "with") checkWithMap(field.value);
          }
        }
      }
    }
  }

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
