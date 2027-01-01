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

const ESCAPE_MAP = {
  "0": "\0",
  a: "\x07",
  b: "\b",
  t: "\t",
  "\t": "\t",
  n: "\n",
  v: "\v",
  f: "\f",
  r: "\r",
  e: "\x1b",
  " ": " ",
  '"': '"',
  "/": "/",
  "\\": "\\",
};

function isSpaceOrTab(ch) {
  return ch === " " || ch === "\t";
}

function isWhitespace(ch) {
  return ch === " " || ch === "\t" || ch === "\n" || ch === "\r";
}

/** Strips a YAML 1.2 plain-scalar trailing comment (# only starts a comment after space/tab or BOS). */
function stripPlainComment(text) {
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "#" && (i === 0 || isSpaceOrTab(text[i - 1]))) {
      return text.slice(0, i).trimEnd();
    }
  }
  return text.trimEnd();
}

/** Reads a YAML single- or double-quoted scalar starting at `pos` inside `src`. */
function readQuotedScalar(src, pos, line) {
  const quote = src[pos];
  let i = pos + 1;
  let curLine = line;
  let out = "";

  while (i < src.length) {
    const ch = src[i];
    if (ch === "\n") curLine++;
    if (quote === "'") {
      if (ch === "'") {
        if (src[i + 1] === "'") {
          out += "'";
          i += 2;
          continue;
        }
        return { value: out, next: i + 1, line: curLine, ok: true };
      }
      out += ch;
      i++;
      continue;
    }

    if (ch === '"') {
      return { value: out, next: i + 1, line: curLine, ok: true };
    }
    if (ch === "\\" && i + 1 < src.length) {
      const esc = src[i + 1];
      if (esc === "\n") {
        curLine++;
        i += 2;
        while (i < src.length && isSpaceOrTab(src[i])) i++;
        continue;
      }
      if (esc in ESCAPE_MAP) {
        out += ESCAPE_MAP[esc];
        i += 2;
        continue;
      }
      if (esc === "x" || esc === "u") {
        const len = esc === "x" ? 2 : 4;
        const hex = src.slice(i + 2, i + 2 + len);
        if (hex.length === len && /^[0-9a-fA-F]+$/.test(hex)) {
          out += String.fromCharCode(Number.parseInt(hex, 16));
          i += 2 + len;
          continue;
        }
      }
      out += esc;
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }

  return { value: out, next: i, line: curLine, ok: false };
}

/** Parses a single-line YAML scalar (quoted or plain) following YAML 1.2 comment rules. */
function parseInlineScalar(raw, line) {
  const trimmed = raw.trimStart();
  if (trimmed === "") return null;
  if (trimmed[0] === "'" || trimmed[0] === '"') {
    const parsed = readQuotedScalar(trimmed, 0, line);
    if (parsed.ok) {
      const rest = trimmed.slice(parsed.next).trimStart();
      if (rest === "" || rest.startsWith("#")) {
        return { kind: "scalar", value: parsed.value, line };
      }
    }
    return { kind: "scalar", value: stripPlainComment(trimmed), line };
  }
  const value = stripPlainComment(trimmed);
  return value === "" ? null : { kind: "scalar", value, line };
}

/** Finds the colon separating a block mapping key from its value, respecting quotes and comments. */
function splitBlockMapping(text, line) {
  let i = 0;
  let key = null;

  if (text[0] === "'" || text[0] === '"') {
    const parsed = readQuotedScalar(text, 0, line);
    if (!parsed.ok) return null;
    key = parsed.value;
    i = parsed.next;
    while (i < text.length && isSpaceOrTab(text[i])) i++;
    if (text[i] !== ":") return null;
    const after = text[i + 1];
    if (after !== undefined && !isSpaceOrTab(after)) return null;
    return { key, restOffset: i + 1 };
  }

  while (i < text.length) {
    const ch = text[i];
    if (ch === "#" && (i === 0 || isSpaceOrTab(text[i - 1]))) return null;
    if (ch === ":" && (i + 1 === text.length || isSpaceOrTab(text[i + 1]))) {
      key = text.slice(0, i).trim();
      if (key === "") return null;
      return { key, restOffset: i + 1 };
    }
    i++;
  }
  return null;
}

function isBlockScalarHeader(text) {
  const cleaned = stripPlainComment(text.trimStart());
  return /^[|>](?:[+-]?\d*|\d*[+-]?)$/.test(cleaned);
}

/**
 * Minimal YAML 1.2 parser with 1-based line tracking supporting block mappings, block sequences,
 * flow mappings, flow sequences, quoted scalars, plain scalars and block scalars.
 */
function parseYamlDocument(content) {
  const src = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = src.split("\n");
  const lineStarts = [];
  let offset = 0;
  for (const line of lines) {
    lineStarts.push(offset);
    offset += line.length + 1;
  }

  function skipFlowWsAndComments(state) {
    while (state.pos < src.length) {
      const ch = src[state.pos];
      if (ch === "\n") {
        state.line++;
        state.pos++;
      } else if (isSpaceOrTab(ch)) {
        state.pos++;
      } else if (ch === "#" && (state.pos === 0 || isWhitespace(src[state.pos - 1]))) {
        while (state.pos < src.length && src[state.pos] !== "\n") state.pos++;
      } else {
        break;
      }
    }
  }

  function readFlowScalar(state, stopChars) {
    const startLine = state.line;
    const ch = src[state.pos];
    if (ch === "'" || ch === '"') {
      const parsed = readQuotedScalar(src, state.pos, state.line);
      state.pos = parsed.next;
      state.line = parsed.line;
      return { kind: "scalar", value: parsed.value, line: startLine };
    }
    let out = "";
    while (state.pos < src.length) {
      const cur = src[state.pos];
      if (stopChars.includes(cur)) break;
      if (
        cur === ":" &&
        (state.pos + 1 === src.length ||
          isWhitespace(src[state.pos + 1]) ||
          stopChars.includes(src[state.pos + 1]))
      ) {
        break;
      }
      if (cur === "#" && state.pos > 0 && isWhitespace(src[state.pos - 1])) {
        while (state.pos < src.length && src[state.pos] !== "\n") state.pos++;
        break;
      }
      if (cur === "\n") {
        state.line++;
        out += " ";
      } else {
        out += cur;
      }
      state.pos++;
    }
    const trimmed = out.trim();
    return trimmed === "" ? null : { kind: "scalar", value: trimmed, line: startLine };
  }

  function parseFlowNode(state, stopChars) {
    skipFlowWsAndComments(state);
    if (state.pos >= src.length) return null;
    const ch = src[state.pos];
    if (ch === "{") return parseFlowMap(state);
    if (ch === "[") return parseFlowSeq(state);
    return readFlowScalar(state, stopChars);
  }

  function parseFlowMap(state) {
    const startLine = state.line;
    state.pos++; // consume '{'
    const entries = [];
    while (state.pos < src.length) {
      skipFlowWsAndComments(state);
      if (state.pos >= src.length) break;
      if (src[state.pos] === "}") {
        state.pos++;
        break;
      }
      if (src[state.pos] === ",") {
        state.pos++;
        continue;
      }
      const before = state.pos;
      const keyLine = state.line;
      const keyNode = readFlowScalar(state, ",}");
      skipFlowWsAndComments(state);
      let value = null;
      let valueLine = keyLine;
      if (src[state.pos] === ":") {
        state.pos++;
        skipFlowWsAndComments(state);
        valueLine = state.line;
        if (state.pos < src.length && src[state.pos] !== "," && src[state.pos] !== "}") {
          value = parseFlowNode(state, ",}");
        }
      }
      if (keyNode !== null) {
        entries.push({ key: keyNode.value, keyLine, value, valueLine });
      }
      skipFlowWsAndComments(state);
      if (src[state.pos] === ",") state.pos++;
      if (state.pos === before) state.pos++;
    }
    return { kind: "map", entries, line: startLine };
  }

  function parseFlowSeq(state) {
    const startLine = state.line;
    state.pos++; // consume '['
    const items = [];
    while (state.pos < src.length) {
      skipFlowWsAndComments(state);
      if (state.pos >= src.length) break;
      if (src[state.pos] === "]") {
        state.pos++;
        break;
      }
      if (src[state.pos] === ",") {
        state.pos++;
        continue;
      }
      const before = state.pos;
      const item = parseFlowNode(state, ",]");
      if (item !== null) items.push(item);
      skipFlowWsAndComments(state);
      if (src[state.pos] === ",") state.pos++;
      if (state.pos === before) state.pos++;
    }
    return { kind: "seq", items, line: startLine };
  }

  function parseFlowAt(lineIndex, col) {
    const state = { pos: lineStarts[lineIndex] + col, line: lineIndex + 1 };
    const node = parseFlowNode(state, "");
    return { node, nextIndex: state.line };
  }

  function nextContentLine(index) {
    let i = index;
    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (
        trimmed !== "" &&
        !trimmed.startsWith("#") &&
        trimmed !== "---" &&
        trimmed !== "..."
      ) {
        return i;
      }
      i++;
    }
    return lines.length;
  }

  function indentOf(line) {
    let n = 0;
    while (n < line.length && line[n] === " ") n++;
    return n;
  }

  function consumeBlockScalar(startIndex, parentIndent) {
    let i = startIndex + 1;
    const body = [];
    while (i < lines.length) {
      const raw = lines[i];
      if (raw.trim() === "") {
        body.push("");
        i++;
        continue;
      }
      if (indentOf(raw) <= parentIndent) break;
      body.push(raw);
      i++;
    }
    return {
      node: { kind: "scalar", value: body.join("\n"), line: startIndex + 1 },
      nextIndex: i,
    };
  }

  function isSeqLine(line, col) {
    if (line[col] !== "-") return false;
    const after = line[col + 1];
    return after === undefined || isSpaceOrTab(after);
  }

  function parseBlockValue(lineIndex, valueCol, parentIndent) {
    const line = lines[lineIndex];
    const trimmed = line.slice(valueCol).trimStart();
    const startCol = line.length - trimmed.length;

    if (trimmed === "" || trimmed.startsWith("#")) {
      const next = nextContentLine(lineIndex + 1);
      if (next >= lines.length) return { node: null, nextIndex: next };
      const nextIndent = indentOf(lines[next]);
      if (nextIndent > parentIndent || (nextIndent === parentIndent && isSeqLine(lines[next], nextIndent))) {
        return parseBlockNode(next, nextIndent);
      }
      return { node: null, nextIndex: next };
    }

    if (trimmed[0] === "{" || trimmed[0] === "[") {
      return parseFlowAt(lineIndex, startCol);
    }

    if (isBlockScalarHeader(trimmed)) {
      return consumeBlockScalar(lineIndex, parentIndent);
    }

    return { node: parseInlineScalar(trimmed, lineIndex + 1), nextIndex: lineIndex + 1 };
  }

  function parseBlockMap(startIndex, mapIndent, firstLineCol = mapIndent) {
    const entries = [];
    let i = startIndex;
    let first = true;

    while (i < lines.length) {
      i = nextContentLine(i);
      if (i >= lines.length) break;
      const line = lines[i];
      const col = first ? firstLineCol : indentOf(line);
      if (!first && col !== mapIndent) break;
      if (!first && isSeqLine(line, col)) break;

      const segment = line.slice(col);
      const split = splitBlockMapping(segment, i + 1);
      if (!split) {
        if (first) return { node: parseInlineScalar(segment, i + 1), nextIndex: i + 1 };
        break;
      }

      const keyLine = i + 1;
      const valueCol = col + split.restOffset;
      const parsed = parseBlockValue(i, valueCol, mapIndent);
      entries.push({
        key: split.key,
        keyLine,
        value: parsed.node,
        valueLine: parsed.node?.line ?? keyLine,
      });
      i = parsed.nextIndex;
      first = false;
    }

    return { node: { kind: "map", entries, line: startIndex + 1 }, nextIndex: i };
  }

  function parseBlockSeq(startIndex, seqIndent) {
    const items = [];
    let i = startIndex;

    while (i < lines.length) {
      i = nextContentLine(i);
      if (i >= lines.length) break;
      const line = lines[i];
      const col = indentOf(line);
      if (col !== seqIndent || !isSeqLine(line, col)) break;

      const afterDash = line.slice(col + 1);
      const trimmed = afterDash.trimStart();
      if (trimmed === "" || trimmed.startsWith("#")) {
        const next = nextContentLine(i + 1);
        if (next < lines.length && indentOf(lines[next]) > seqIndent) {
          const parsed = parseBlockNode(next, indentOf(lines[next]));
          if (parsed.node !== null) items.push(parsed.node);
          i = parsed.nextIndex;
        } else {
          i = next;
        }
        continue;
      }

      const itemCol = line.length - trimmed.length;
      if (trimmed[0] === "{" || trimmed[0] === "[") {
        const parsed = parseFlowAt(i, itemCol);
        if (parsed.node !== null) items.push(parsed.node);
        i = parsed.nextIndex;
      } else if (isSeqLine(line, itemCol)) {
        const parsed = parseBlockSeq(i, itemCol);
        items.push(parsed.node);
        i = parsed.nextIndex;
      } else if (isBlockScalarHeader(trimmed)) {
        const parsed = consumeBlockScalar(i, seqIndent);
        items.push(parsed.node);
        i = parsed.nextIndex;
      } else if (splitBlockMapping(trimmed, i + 1)) {
        const parsed = parseBlockMap(i, itemCol, itemCol);
        if (parsed.node !== null) items.push(parsed.node);
        i = parsed.nextIndex;
      } else {
        const scalar = parseInlineScalar(trimmed, i + 1);
        if (scalar !== null) items.push(scalar);
        i++;
      }
    }

    return { node: { kind: "seq", items, line: startIndex + 1 }, nextIndex: i };
  }

  function parseBlockNode(startIndex, nodeIndent) {
    const line = lines[startIndex];
    const trimmed = line.slice(nodeIndent);
    if (trimmed[0] === "{" || trimmed[0] === "[") {
      return parseFlowAt(startIndex, nodeIndent);
    }
    if (isSeqLine(line, nodeIndent)) {
      return parseBlockSeq(startIndex, nodeIndent);
    }
    if (splitBlockMapping(trimmed, startIndex + 1)) {
      return parseBlockMap(startIndex, nodeIndent);
    }
    return { node: parseInlineScalar(trimmed, startIndex + 1), nextIndex: startIndex + 1 };
  }

  const first = nextContentLine(0);
  if (first >= lines.length) return null;
  return parseBlockNode(first, indentOf(lines[first])).node;
}

function getLastEntry(mapNode, key) {
  let found = null;
  for (const entry of mapNode.entries) {
    if (entry.key === key) found = entry;
  }
  return found;
}

function isSetupNodeUses(value) {
  return typeof value === "string" && /^actions\/setup-node(?:@|\s|$)/.test(value.trim());
}

/**
 * Checks one GitHub Actions workflow file for Node version drift:
 *   1. Any `node-version:` occurrence (comments included, matching existing repo contract).
 *   2. Any `with.node-version-file` pointing anywhere other than `.nvmrc`.
 *   3. Any `actions/setup-node` step (block or flow) whose `with` inputs omit `node-version-file: .nvmrc`.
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

  const doc = parseYamlDocument(content);

  function visit(node) {
    if (!node) return;
    if (node.kind === "seq") {
      for (const item of node.items) visit(item);
      return;
    }
    if (node.kind !== "map") return;

    const usesEntry = getLastEntry(node, "uses");
    const withEntry = getLastEntry(node, "with");
    const isSetupNode =
      usesEntry?.value?.kind === "scalar" && isSetupNodeUses(usesEntry.value.value);

    let hasValidNodeVersionFile = false;
    let hasStepNodeError = false;

    if (withEntry?.value?.kind === "map") {
      for (const input of withEntry.value.entries) {
        if (input.key === "node-version") {
          hasStepNodeError = true;
        }
        if (input.key === "node-version-file") {
          const val = input.value?.kind === "scalar" ? input.value.value : "";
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
    }

    if (isSetupNode && !hasValidNodeVersionFile && !hasStepNodeError) {
      const hasLiteralOnUsesLine = literalLines.has(usesEntry.keyLine);
      if (!hasLiteralOnUsesLine) {
        errors.push(
          `${filePath}:${usesEntry.keyLine} uses actions/setup-node without "node-version-file: .nvmrc".`,
        );
      }
    }

    for (const entry of node.entries) {
      visit(entry.value);
    }
  }

  visit(doc);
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
