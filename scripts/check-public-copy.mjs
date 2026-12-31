// Verifies public copy and app facts against content/app-facts.json.
//
// Checks:
//   1. Every app in content/app-facts.json has its product page; live apps with an App Store ID
//      must link to that live App Store ID, must never carry a wrong/mismatched apps.apple.com
//      ID, must not contain "coming soon" or any forbidden stale string on any of their pages,
//      guides, or homepage/layout mentions, and must only list prices present in livePrices.
//   2. No public page, layout, error boundary (including app/global-error.tsx), shared component
//      or guide leaks internal-decision / lore negations or banned AI marketing cliches.
//   3. Optional --verify-asc mode checks live App Store Connect app status against
//      content/app-facts.json using ~/.appstoreconnect/issuer_id and AuthKey_696V48WHD2.p8,
//      skipping gracefully when credentials are absent (such as in GitHub CI).
//
// Run via `npm run check:copy` or `node scripts/check-public-copy.mjs [--verify-asc]`.

import crypto from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_ASC_KEY_ID = '696V48WHD2';

export const LIVE_ASC_STATES = new Set([
  'READY_FOR_SALE',
  'READY_FOR_DISTRIBUTION',
]);

export const INTERNAL_LEAK_PATTERNS = [
  { label: 'koi do not become dragons', pattern: /\bkoi do not become dragons\b/i },
  { label: 'koi do not turn into dragons', pattern: /\bkoi do not turn into dragons\b/i },
  { label: 'koi become dragons', pattern: /\bkoi become dragons\b/i },
  { label: 'ratified', pattern: /\bratified\b/i },
  { label: 'comedy pivot', pattern: /\bcomedy pivot\b/i },
  { label: 'brand board', pattern: /\bbrand board\b/i },
  { label: 'ADR 00', pattern: /\badr 00/i },
];

export const BANNED_AI_CLICHE_PATTERNS = [
  { label: 'crafted with intention', pattern: /\bcrafted with intention\b/i },
  { label: 'elevate your', pattern: /\belevate your\b/i },
  { label: 'unlock the power of', pattern: /\bunlock the power of\b/i },
  { label: 'bespoke experience', pattern: /\bbespoke experience\b/i },
  { label: 'reimagined for', pattern: /\breimagined for\b/i },
  { label: 'thoughtfully curated', pattern: /\bthoughtfully\s+curated\b/i },
  { label: 'hand-picked', pattern: /\bhand[- ]picked\b/i },
  { label: 'seasoned pro', pattern: /\bseasoned\s+pro(?:s|fessional)?\b/i },
  { label: 'designed to help you', pattern: /\bdesigned\s+to\s+help\s+you\b/i },
  { label: 'game-changer', pattern: /\bgame[- ]changer\b/i },
  { label: 'effortless', pattern: /\beffortless(?:ly)?\b/i },
  { label: 'heirloom', pattern: /\bheirloom(?:[- ](?:grade|weighted))?\b/i },
  { label: 'whether you are a beginner', pattern: /\bwhether\s+you(?:'re|\s+are)\s+a\s+beginner\b/i },
];

const QA_META_LEAK_PATTERNS = [
  { label: 'verified product page', pattern: /\bverified\s+(?:(?:uk|us|uk\/us|us\/uk)\s+)?product(?:\s+(?:page|link|url)s?)?\b/i },
  { label: 'goes straight to', pattern: /\b(?:every\s+link\s+)?goes\s+straight\s+to\b/i },
  { label: 'direct product link/page', pattern: /\bdirect\s+product\s+(?:link|page|url)s?\b/i },
  { label: 'live-verified', pattern: /\blive[- ]verified\b/i },
  { label: 'in-stock verified', pattern: /\bin[- ]stock\s+verified\b/i },
  { label: 'checked in stock', pattern: /\bchecked\s+in\s+stock\b/i },
  { label: 'no search pages', pattern: /\bno\s+search\s+(?:pages?|links?|urls?)\b/i },
  { label: 'approved retailer', pattern: /\bapproved\s+retailer(?:s)?\b/i },
  { label: 'applied-for retailer', pattern: /\bapplied[- ]for\s+retailer(?:s)?\b/i },
  { label: 'affiliate partner', pattern: /\baffiliate\s+partner(?:s)?\b/i },
  { label: 'curated affiliate', pattern: /\bcurated\s+affiliate\b/i },
  { label: 'apples-to-apples', pattern: /\bapples[- ]to[- ]apples\b/i },
  { label: 'single-tool', pattern: /\bsingle[- ]tool\b/i },
  { label: 'tiering', pattern: /\btiering\b/i },
  { label: 'equal first-class', pattern: /\bequal\s+first[- ]class\b/i },
  { label: 'never a single-colour pack', pattern: /\bnever\s+a\s+single[- ]colou?r\b/i },
];

const CODE_IDENTIFIER_LEAK_PATTERNS = [
  { label: 'unitKind', pattern: /\bunitKind\b/i },
];

const PRIVACY_JARGON_PATTERNS = [
  { label: 'cookieless', pattern: /\bcookieless\b/i },
  { label: 'zero-PII', pattern: /\bzero[- ]pii\b/i },
  { label: 'no cookies or localStorage', pattern: /\bno\s+cookies\s+or\s+localstorage\b/i },
];

const MAX_AFFILIATE_DISCLOSURE_LENGTH = 160;
const UNRESOLVED_DISCLOSURE_PLACEHOLDER = 'Some links below are affiliate links.';
const AFFILIATE_DISCLOSURE_SIGNAL =
  /\b(?:affiliate\s+links?|amazon\s+associate|earns?\s+(?:a\s+small\s+|no\s+)?commission)\b/i;

const INLINE_JSX_TAGS = new Set([
  'strong', 'b', 'em', 'i', 'span', 'a', 'Link', 'code',
  'mark', 'small', 'u', 's', 'sub', 'sup', 'abbr', 'time', 'wbr',
]);

const NON_COPY_JSX_ATTR_REGEX =
  /(?:\b(?:from|import|require|className|class|href|src|id|rel|target|type|role|key|name|htmlFor|lang|dateTime|sizes|style)\s*=|\bfrom\s*$|data-[\w-]+\s*=)\s*$/i;

const CODE_EXTENSIONS = new Set(['.tsx', '.ts', '.jsx', '.js']);
const PUBLIC_BASENAMES = new Set([
  'page.tsx',
  'page.ts',
  'page.jsx',
  'page.js',
  'layout.tsx',
  'layout.ts',
  'layout.jsx',
  'layout.js',
  'global-error.tsx',
  'global-error.ts',
  'global-error.jsx',
  'global-error.js',
  'error.tsx',
  'error.ts',
  'error.jsx',
  'error.js',
  'not-found.tsx',
  'not-found.ts',
  'not-found.jsx',
  'not-found.js',
]);

const APP_STORE_URL_REGEX = /https?:\/\/apps\.apple\.com\/[^"'\s<>`)]*/gi;
const PRICE_REGEX =
  /(?<![\w$])(?:([£$€¥])\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)|\b(GBP|USD|EUR)\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?))(?![\d])/gi;

const ROOT_DISALLOWED_STALE_STRINGS = [
  'coming soon',
  'coming to the app store',
];

function stripDiacritics(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Strips JS/TS/JSX comments while keeping string URLs like "https://..." intact.
 * Replaces comment characters with spaces (preserving newlines) so copy checks only inspect
 * public-facing source rather than internal engineering comments.
 */
export function stripSourceComments(source) {
  const withoutBlocks = source.replace(/\{?\/\*[\s\S]*?\*\/\}?/g, (match) =>
    match.replace(/[^\n]/g, ' '),
  );
  return withoutBlocks.replace(/^([\t ]*)\/\/[^\n]*/gm, '$1');
}

/**
 * Normalizes punctuation, HTML entities and whitespace so phrase checks catch multi-line
 * JSX text and typographic apostrophes consistently.
 */
export function normalizeCopyText(text) {
  return text
    .replace(/&apos;|&#39;|&#x27;|[\u2018\u2019]/g, "'")
    .replace(/&quot;|&#34;|[\u201C\u201D]/g, '"')
    .replace(/&pound;|&#163;/g, '£')
    .replace(/&euro;|&#8364;/g, '€')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normalizes a currency amount string like "£ 7.99/yr" or "GBP 7.99" to a canonical token. */
export function normalizePriceToken(price) {
  const cleaned = normalizeCopyText(price);
  const symbolMatch = cleaned.match(/^([£$€¥])\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/);
  if (symbolMatch) {
    return `${symbolMatch[1]}${symbolMatch[2]}`;
  }
  const codeMatch = cleaned.match(/^(GBP|USD|EUR)\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)/i);
  if (codeMatch) {
    return `${codeMatch[1].toUpperCase()} ${codeMatch[2]}`;
  }
  return cleaned;
}

/** Extracts all normalized currency amounts from normalized public copy text. */
export function extractPrices(text) {
  const normalized = normalizeCopyText(text);
  const found = [];
  for (const match of normalized.matchAll(PRICE_REGEX)) {
    if (match[1] && match[2]) {
      found.push(`${match[1]}${match[2]}`);
    } else if (match[3] && match[4]) {
      found.push(`${match[3].toUpperCase()} ${match[4]}`);
    }
  }
  return found;
}

/** Extracts all apps.apple.com URLs and their parsed numeric app IDs (or null if omitted). */
export function extractAppStoreLinks(source) {
  const links = [];
  for (const match of source.matchAll(APP_STORE_URL_REGEX)) {
    const url = match[0].replace(/[.,;:!?]+$/, '');
    const idMatch = url.match(/\bid(\d+)\b/i);
    links.push({ url, appStoreId: idMatch ? idMatch[1] : null });
  }
  return links;
}

/** Reads a file and returns comment-stripped raw text plus normalized text for phrase matching. */
function readPublicFile(absPath) {
  const raw = readFileSync(absPath, 'utf8');
  const ext = path.extname(absPath).toLowerCase();
  const visible = CODE_EXTENSIONS.has(ext) ? stripSourceComments(raw) : raw;
  return {
    visible,
    normalized: normalizeCopyText(visible),
  };
}

/** Recursively walks `dir`, returning repo-relative POSIX paths matching `predicate`. */
function walkFiles(rootDir, relDir, predicate) {
  const absDir = path.join(rootDir, relDir);
  if (!existsSync(absDir)) return [];
  const results = [];
  for (const entry of readdirSync(absDir)) {
    const childRel = path.posix.join(relDir, entry);
    const childAbs = path.join(rootDir, childRel);
    const stats = statSync(childAbs);
    if (stats.isDirectory()) {
      results.push(...walkFiles(rootDir, childRel, predicate));
    } else if (predicate(childRel, entry)) {
      results.push(childRel);
    }
  }
  return results.sort();
}

/** Loads and validates content/app-facts.json from `rootDir`. */
export function loadAppFacts(rootDir) {
  const factsPath = path.join(rootDir, 'content', 'app-facts.json');
  if (!existsSync(factsPath)) {
    throw new Error('Missing content/app-facts.json.');
  }
  const parsed = JSON.parse(readFileSync(factsPath, 'utf8'));
  if (!parsed || typeof parsed !== 'object' || !parsed.apps || typeof parsed.apps !== 'object') {
    throw new Error('content/app-facts.json must contain a top-level "apps" object.');
  }
  const entries = Object.entries(parsed.apps);
  if (entries.length === 0) {
    throw new Error('content/app-facts.json lists no apps.');
  }
  for (const [key, app] of entries) {
    if (!app || typeof app !== 'object') {
      throw new Error(`content/app-facts.json: "${key}" must be an object.`);
    }
    if (typeof app.name !== 'string' || !app.name.trim()) {
      throw new Error(`content/app-facts.json: "${key}" is missing a name.`);
    }
    if (typeof app.pagePath !== 'string' || !app.pagePath.trim()) {
      throw new Error(`content/app-facts.json: "${key}" is missing pagePath.`);
    }
    if (app.status !== 'live' && app.status !== 'waitlist') {
      throw new Error(`content/app-facts.json: "${key}" status must be "live" or "waitlist".`);
    }
    if (!Array.isArray(app.forbiddenStaleStrings)) {
      throw new Error(`content/app-facts.json: "${key}" must include a forbiddenStaleStrings array.`);
    }
    if (!Array.isArray(app.livePrices) || !app.livePrices.every((p) => typeof p === 'string')) {
      throw new Error(`content/app-facts.json: "${key}" must include a livePrices string array.`);
    }
  }
  return parsed;
}

/** Collects all files belonging to a specific app (product page, subpages, layouts, guides). */
function collectAppFiles(rootDir, app) {
  const files = new Set();
  if (existsSync(path.join(rootDir, app.pagePath))) {
    files.add(app.pagePath);
  }
  if (typeof app.pagesDir === 'string' && app.pagesDir.trim()) {
    for (const rel of walkFiles(rootDir, app.pagesDir, (_rel, name) => PUBLIC_BASENAMES.has(name))) {
      files.add(rel);
    }
  }
  if (typeof app.contentDir === 'string' && app.contentDir.trim()) {
    for (const rel of walkFiles(rootDir, app.contentDir, (_rel, name) => name.endsWith('.md'))) {
      files.add(rel);
    }
  }
  return [...files].sort();
}

/** Returns true when `relPath` is a dedicated privacy notice page. */
function isPrivacyPublicPath(relPath) {
  return relPath === 'app/privacy/page.tsx' || /^app\/[^/]+\/privacy\//.test(relPath);
}

/** Counts prose sentences in a copy string while ignoring decimals (£4.99) and Ltd./Inc. */
function countSentences(text) {
  const cleaned = normalizeCopyText(text).replace(
    /\b(?:Ltd|Inc|Mr|Mrs|Ms|Dr|St|e\.g|i\.e)\./gi,
    (match) => match.slice(0, -1),
  );
  if (!cleaned) return 0;
  const parts = cleaned
    .split(/(?:[.!?]+)(?!\d)(?=\s|$)/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length;
}

/**
 * Extracts customer-facing string literals (double/single quotes and static template chunks)
 * from comment-stripped JS/TS/JSX source, skipping module specifiers and technical attributes.
 */
function extractCopyStringLiterals(source) {
  const strings = [];
  let i = 0;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      const start = i;
      const prefix = source.slice(Math.max(0, start - 40), start);
      i++;
      let buf = '';
      while (i < len) {
        const cur = source[i];
        if (cur === '\\' && i + 1 < len) {
          const next = source[i + 1];
          if (next === 'n') buf += '\n';
          else if (next === 't') buf += ' ';
          else buf += next;
          i += 2;
          continue;
        }
        if (quote === '`' && cur === '$' && source[i + 1] === '{') {
          if (buf.trim()) strings.push(buf);
          buf = '';
          i += 2;
          let depth = 1;
          while (i < len && depth > 0) {
            if (source[i] === '{') depth++;
            else if (source[i] === '}') depth--;
            i++;
          }
          continue;
        }
        if (cur === quote) {
          i++;
          break;
        }
        buf += cur;
        i++;
      }
      if (buf.trim() && !NON_COPY_JSX_ATTR_REGEX.test(prefix)) {
        strings.push(buf);
      }
      continue;
    }
    i++;
  }
  return strings;
}

/**
 * Strips JSX/HTML tags from `source` while respecting quoted attribute values and nested
 * `{...}` expressions (e.g. `style={{ color: "var(--text)" }}`).
 * When `inlineOnly` is true, strips only inline formatting/link tags so split words like
 * `<p>verified <strong>UK</strong> product page</p>` join into continuous rendered prose.
 */
function stripJsxTags(source, { inlineOnly = false, replacement = '' } = {}) {
  let out = '';
  let i = 0;
  const len = source.length;

  while (i < len) {
    if (source[i] === '<') {
      const tagMatch = source.slice(i).match(/^<(\/?)([A-Za-z][\w.-]*)(?=[\s/>])/);
      if (tagMatch) {
        const isClosing = tagMatch[1] === '/';
        const tagName = tagMatch[2];
        const isInline = INLINE_JSX_TAGS.has(tagName);
        const shouldStrip = inlineOnly ? isInline : /^[a-z]/.test(tagName) || isInline;
        if (shouldStrip) {
          let j = i + tagMatch[0].length;
          let foundEnd = false;
          while (j < len) {
            const ch = source[j];
            if (ch === '"' || ch === "'" || ch === '`') {
              const quote = ch;
              j++;
              while (j < len) {
                if (source[j] === '\\' && j + 1 < len) {
                  j += 2;
                } else if (source[j] === quote) {
                  j++;
                  break;
                } else {
                  j++;
                }
              }
              continue;
            }
            if (ch === '{') {
              let depth = 1;
              j++;
              while (j < len && depth > 0) {
                if (source[j] === '{') depth++;
                else if (source[j] === '}') depth--;
                j++;
              }
              continue;
            }
            if (ch === '>') {
              j++;
              foundEnd = true;
              break;
            }
            j++;
          }
          if (foundEnd) {
            // Preserve closing tags only if we didn't match an allowed tag name (already checked).
            if (isClosing || shouldStrip) {
              out += replacement;
              i = j;
              continue;
            }
          }
        }
      }
    }
    out += source[i++];
  }

  return out;
}

/**
 * Joins prose split across inline JSX/HTML tags (and JSX explicit space literals `{" "}`)
 * or inline markdown emphasis so phrase checks see what a visitor actually reads.
 */
function flattenInlineMarkup(relPath, visibleSource) {
  const ext = path.extname(relPath).toLowerCase();
  if (ext === '.tsx' || ext === '.jsx') {
    return stripJsxTags(visibleSource, { inlineOnly: true, replacement: '' }).replace(
      /\{\s*(["'])\s+\1\s*\}/g,
      ' ',
    );
  }
  if (ext === '.md') {
    return stripJsxTags(visibleSource, { inlineOnly: true, replacement: '' }).replace(
      /(\*\*|__|[*_`])(?=\S)([\s\S]*?\S)\1/g,
      '$2',
    );
  }
  return visibleSource;
}

/** Extracts plain JSX text nodes between tag boundaries (`>` ... `<`), stripping `{...}` expressions. */
function extractJsxTextNodes(source) {
  const nodes = [];
  const joinedInline = stripJsxTags(source, { inlineOnly: true, replacement: '' }).replace(
    /\{\s*(["'])\s+\1\s*\}/g,
    ' ',
  );
  for (const match of joinedInline.matchAll(/(?<!=)>([^<>]+)</g)) {
    const plain = match[1].replace(/\{[^{}]*\}/g, ' ');
    const cleaned = normalizeCopyText(plain);
    if (cleaned) nodes.push(cleaned);
  }
  return nodes;
}

/** Extracts all customer-facing copy chunks for identifier-collision and disclosure checks. */
function extractCustomerFacingChunks(relPath, visibleSource) {
  const ext = path.extname(relPath).toLowerCase();
  if (!CODE_EXTENSIONS.has(ext)) {
    const flattened = flattenInlineMarkup(relPath, visibleSource);
    return flattened
      .split(/\r?\n\s*\r?\n/)
      .map((chunk) => normalizeCopyText(chunk))
      .filter(Boolean);
  }
  const chunks = extractCopyStringLiterals(visibleSource);
  if (ext === '.tsx' || ext === '.jsx') {
    chunks.push(...extractJsxTextNodes(visibleSource));
  }
  return chunks;
}

/** Validates a single affiliate disclosure candidate against the 1-sentence / 160-char rule. */
function validateDisclosureCandidate(relPath, text, problems) {
  const normalized = normalizeCopyText(text);
  if (!normalized) return;
  const sentences = countSentences(normalized);
  if (sentences > 1) {
    problems.push(
      `${relPath}: affiliate disclosure must be strictly 1 sentence (found ${sentences}): "${normalized}".`,
    );
  }
  if (normalized.length > MAX_AFFILIATE_DISCLOSURE_LENGTH) {
    problems.push(
      `${relPath}: affiliate disclosure exceeds ${MAX_AFFILIATE_DISCLOSURE_LENGTH} characters (${normalized.length}): "${normalized}".`,
    );
  }
}

/** Picks the worst-case candidate string (most sentences first, then longest length). */
function pickWorstCaseCandidate(candidates) {
  let best = '';
  let bestSentences = -1;
  for (const candidate of candidates) {
    const normalized = normalizeCopyText(candidate);
    if (!normalized) continue;
    const sentences = countSentences(normalized);
    if (
      sentences > bestSentences ||
      (sentences === bestSentences && normalized.length > best.length)
    ) {
      best = normalized;
      bestSentences = sentences;
    }
  }
  return best;
}

/** Reads a balanced `{ ... }` block starting at `openBraceIndex` in `source`. */
function readBalancedBlock(source, openBraceIndex) {
  if (source[openBraceIndex] !== '{') return null;
  let depth = 0;
  let i = openBraceIndex;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      i++;
      while (i < source.length) {
        if (source[i] === '\\' && i + 1 < source.length) i += 2;
        else if (source[i] === quote) {
          i++;
          break;
        } else {
          i++;
        }
      }
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return source.slice(openBraceIndex + 1, i);
    }
    i++;
  }
  return null;
}

/**
 * Resolves local helper functions and string variables inside a file so JSX expressions
 * such as `{disclosure}` or `{affiliateDisclosureText(paid, associate)}` inside a disclosure
 * banner resolve to their worst-case string instead of being dropped.
 */
function resolveLocalStringSymbols(visibleSource) {
  const functions = new Map();
  const variables = new Map();

  // 1. Named function declarations returning string literals.
  const fnRegex = /\bfunction\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)(?:\s*:[^{]+)?\s*\{/g;
  for (const match of visibleSource.matchAll(fnRegex)) {
    const fnName = match[1];
    const openBrace = match.index + match[0].length - 1;
    const body = readBalancedBlock(visibleSource, openBrace);
    if (!body) continue;
    const returnCandidates = [];
    for (const retMatch of body.matchAll(/\breturn\s+([^;]+);/g)) {
      returnCandidates.push(...extractCopyStringLiterals(retMatch[1]));
    }
    const worst = pickWorstCaseCandidate(returnCandidates);
    if (worst) functions.set(fnName, worst);
  }

  // 2. Local variable initializers (string literals, ternaries, or calls to local helpers).
  const varRegex = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::[^=;]+)?=\s*([^;]+);/g;
  for (const match of visibleSource.matchAll(varRegex)) {
    const varName = match[1];
    const rhs = match[2].trim();
    const callMatch = rhs.match(/^([A-Za-z_$][\w$]*)\s*\(/);
    if (callMatch && functions.has(callMatch[1])) {
      variables.set(varName, functions.get(callMatch[1]));
      continue;
    }
    if (/^[A-Za-z_$][\w$]*$/.test(rhs) && variables.has(rhs)) {
      variables.set(varName, variables.get(rhs));
      continue;
    }
    // Arrow function returning a block or string expression.
    const arrowBlockIdx = rhs.indexOf('=>');
    if (arrowBlockIdx !== -1) {
      const arrowTail = rhs.slice(arrowBlockIdx + 2).trim();
      const arrowStrings = extractCopyStringLiterals(arrowTail);
      const worstArrow = pickWorstCaseCandidate(arrowStrings);
      if (worstArrow) functions.set(varName, worstArrow);
      continue;
    }
    const literals = extractCopyStringLiterals(rhs);
    const worst = pickWorstCaseCandidate(literals);
    if (worst) variables.set(varName, worst);
  }

  return { functions, variables };
}

/**
 * Reconstructs worst-case rendered text inside a JSX affiliate disclosure container so
 * concatenated conditional fragments (`{paid ? "..." : "..."}{associate && "..."}`) AND
 * sibling text beside variable expressions (`{disclosure} Prices change.`) cannot evade
 * the 1-sentence / 160-character limit.
 */
function reconstructWorstCaseJsxText(jsxFragment, symbols) {
  // Flatten inline formatting tags first, then replace block tags with spaces so sibling
  // elements (e.g. `<p>{disclosure}</p><span>Prices change.</span>`) stay separated.
  let rendered = stripJsxTags(jsxFragment, { inlineOnly: true, replacement: '' });
  rendered = stripJsxTags(rendered, { inlineOnly: false, replacement: ' ' });

  // Replace `{cond ? "A" : "B"}` with the worst-case branch.
  rendered = rendered.replace(
    /\{[^{}]*?\?\s*(["'`])((?:\\.|(?!\1)[\s\S])*)\1\s*:\s*(["'`])((?:\\.|(?!\3)[\s\S])*)\3\s*\}/g,
    (_match, _q1, a, _q2, b) => pickWorstCaseCandidate([a, b]),
  );
  // Replace `{cond && "C"}` with `"C"` (worst-case truthy branch).
  rendered = rendered.replace(
    /\{[^{}]*?&&\s*(["'`])((?:\\.|(?!\1)[\s\S])*)\1\s*\}/g,
    (_match, _q, text) => text,
  );
  // Replace `{"D"}` string expression literals with `"D"`.
  rendered = rendered.replace(
    /\{\s*(["'`])((?:\\.|(?!\1)[\s\S])*)\1\s*\}/g,
    (_match, _q, text) => text,
  );
  // Resolve `{varName}`, `{fnName(...)}`, or fall back to a 1-sentence placeholder so
  // sibling text like `{disclosure} Prices change.` always triggers the multi-sentence gate.
  rendered = rendered.replace(/\{([^{}]*)\}/g, (_match, rawExpr) => {
    const expr = rawExpr.trim();
    if (!expr) return '';
    if (symbols.variables.has(expr)) {
      return symbols.variables.get(expr);
    }
    const callMatch = expr.match(/^([A-Za-z_$][\w$]*)\s*\(/);
    if (callMatch && symbols.functions.has(callMatch[1])) {
      return symbols.functions.get(callMatch[1]);
    }
    return UNRESOLVED_DISCLOSURE_PLACEHOLDER;
  });

  return normalizeCopyText(rendered);
}

/**
 * Enforces strictly 1-sentence, <=160-character affiliate disclosures on all non-privacy
 * public files (both standalone disclosure strings and rendered JSX disclosure blocks).
 */
function checkAffiliateDisclosures(relPath, visibleSource, customerChunks, problems) {
  if (isPrivacyPublicPath(relPath)) return;

  for (const chunk of customerChunks) {
    if (AFFILIATE_DISCLOSURE_SIGNAL.test(chunk)) {
      validateDisclosureCandidate(relPath, chunk, problems);
    }
  }

  const ext = path.extname(relPath).toLowerCase();
  if (ext !== '.tsx' && ext !== '.jsx') return;

  const symbols = resolveLocalStringSymbols(visibleSource);
  const asideRegex = /<aside\b([^>]*)>([\s\S]*?)<\/aside>/gi;
  for (const match of visibleSource.matchAll(asideRegex)) {
    const attrs = match[1];
    const body = match[2];
    if (!/(?:kit-disclosure|affiliate[- ]disclosure|aria-label\s*=\s*["']Affiliate disclosure["'])/i.test(attrs)) {
      continue;
    }
    const paragraphs = [...body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)];
    if (paragraphs.length > 1) {
      problems.push(
        `${relPath}: affiliate disclosure block must contain at most 1 paragraph (found ${paragraphs.length}).`,
      );
    }
    // Check the full disclosure container body (catches sibling text inside `<p>` as well
    // as extra sibling elements beside `<p>` inside `<aside className="kit-disclosure">`).
    const fullWorstCase = reconstructWorstCaseJsxText(body, symbols);
    if (fullWorstCase) {
      validateDisclosureCandidate(relPath, fullWorstCase, problems);
    }
  }
}

/** Collects all public pages, layouts, error boundaries, shared UI components, copy-bearing lib files and markdown guides. */
export function collectPublicFiles(rootDir) {
  const files = new Set();
  for (const rel of walkFiles(rootDir, 'app', (relPath, name) => {
    if (
      relPath.startsWith('app/api/') ||
      relPath.startsWith('app/monitoring/') ||
      relPath === 'app/sitemap.ts'
    ) {
      return false;
    }
    return CODE_EXTENSIONS.has(path.extname(name).toLowerCase());
  })) {
    files.add(rel);
  }
  for (const rel of walkFiles(rootDir, 'content', (_rel, name) => name.endsWith('.md'))) {
    files.add(rel);
  }
  return [...files].sort();
}

function buildStaleTermMap(app, { includeWaitlistWord = false } = {}) {
  const staleTerms = new Map();
  staleTerms.set('coming soon', 'coming soon');
  if (includeWaitlistWord) {
    staleTerms.set('waitlist', 'waitlist');
  }
  for (const term of app.forbiddenStaleStrings) {
    if (typeof term !== 'string' || !term.trim()) continue;
    const normalizedTerm = normalizeCopyText(term).toLowerCase();
    if (!staleTerms.has(normalizedTerm)) {
      staleTerms.set(normalizedTerm, term);
    }
  }
  return staleTerms;
}

function checkAllowedPrices(locationLabel, app, normalizedText, problems) {
  const allowedPrices = new Set(app.livePrices.map((p) => normalizePriceToken(p)));
  const allowedLabel = allowedPrices.size > 0 ? [...allowedPrices].join(', ') : 'none';
  const seen = new Set();
  for (const price of extractPrices(normalizedText)) {
    if (!allowedPrices.has(price) && !seen.has(price)) {
      seen.add(price);
      problems.push(
        `${locationLabel}: app "${app.name}" contains unlisted price "${price}" (allowed livePrices: ${allowedLabel}).`,
      );
    }
  }
}

function checkAppStoreLinksForApp(locationLabel, app, visibleSource, problems, { requireLink = false } = {}) {
  const links = extractAppStoreLinks(visibleSource);
  const expectedId =
    app.status === 'live' && typeof app.appStoreId === 'string' && app.appStoreId.trim()
      ? app.appStoreId.trim()
      : null;

  if (expectedId) {
    let foundExpected = false;
    for (const link of links) {
      if (link.appStoreId === expectedId) {
        foundExpected = true;
      } else {
        problems.push(
          `${locationLabel}: live app "${app.name}" links to wrong App Store URL "${link.url}" (expected id${expectedId}).`,
        );
      }
    }
    if (requireLink && !foundExpected) {
      problems.push(
        `${locationLabel}: live app "${app.name}" is missing its App Store link for id${expectedId}.`,
      );
    }
  } else {
    for (const link of links) {
      problems.push(
        `${locationLabel}: ${app.status} app "${app.name}" must not link to App Store URL "${link.url}".`,
      );
    }
  }
}

/** Identifies which apps from `apps` are referenced in a JSX block or text snippet. */
function findMentionedApps(snippet, apps) {
  const plain = stripDiacritics(normalizeCopyText(snippet)).toLowerCase();
  const mentioned = [];
  for (const [slug, app] of Object.entries(apps)) {
    const plainName = stripDiacritics(app.name).toLowerCase();
    const route = app.pagesDir ? `/${path.posix.basename(app.pagesDir)}` : `/${slug}`;
    const hasName = plain.includes(plainName);
    const hasRoute =
      snippet.includes(`"${route}"`) ||
      snippet.includes(`'${route}'`) ||
      snippet.includes(`"${route}/`) ||
      snippet.includes(`'${route}/`);
    const hasWaitlistUrl =
      typeof app.waitlistUrl === 'string' && app.waitlistUrl && snippet.includes(app.waitlistUrl);
    const hasWebsiteUrl =
      typeof app.websiteUrl === 'string' && app.websiteUrl && snippet.includes(app.websiteUrl);
    if (hasName || hasRoute || hasWaitlistUrl || hasWebsiteUrl) {
      mentioned.push([slug, app]);
    }
  }
  return mentioned;
}

/**
 * Extracts balanced JSX elements (`article`, `Link`, `a`, `section`, `div`) from `source`
 * that reference exactly one app, returning the outermost single-app block(s) per app.
 */
function extractSingleAppBlocks(source, apps) {
  const openTagRegex = /<(article|Link|a|section|div)\b[^>]*>/g;
  const candidates = [];

  for (const match of source.matchAll(openTagRegex)) {
    const fullOpenTag = match[0];
    if (fullOpenTag.endsWith('/>')) continue;
    const tagName = match[1];
    const start = match.index;
    const tagScan = new RegExp(`<(/)?${tagName}\\b[^>]*>`, 'g');
    tagScan.lastIndex = start + fullOpenTag.length;

    let depth = 1;
    let end = -1;
    let token;
    while ((token = tagScan.exec(source)) !== null) {
      if (token[1] === '/') {
        depth--;
        if (depth === 0) {
          end = token.index + token[0].length;
          break;
        }
      } else if (!token[0].endsWith('/>')) {
        depth++;
      }
    }

    if (end === -1) continue;
    const text = source.slice(start, end);
    const mentioned = findMentionedApps(text, apps);
    if (mentioned.length === 1) {
      const [slug, app] = mentioned[0];
      candidates.push({ slug, app, start, end, text });
    }
  }

  return candidates.filter(
    (block) =>
      !candidates.some(
        (other) =>
          other !== block &&
          other.slug === block.slug &&
          other.start <= block.start &&
          other.end >= block.end,
      ),
  );
}

/**
 * Verifies root studio files (`app/page.tsx` and `app/layout.tsx`) against live app facts:
 *   - No root-level "coming soon" / "coming to the app store" claims
 *   - Any apps.apple.com URL must belong to a live app
 *   - Any currency price must belong to an app's allowed livePrices
 *   - Per-app cards/blocks on app/page.tsx must obey that app's live facts, App Store ID and prices
 *   - Clauses/sentences mentioning live apps (and no waitlist apps) must not carry stale claims
 */
function checkRootFileAgainstFacts(rootDir, relPath, apps, problems) {
  const absPath = path.join(rootDir, relPath);
  if (!existsSync(absPath)) return;

  const { visible, normalized } = readPublicFile(absPath);
  const lowerAll = normalized.toLowerCase();

  for (const term of ROOT_DISALLOWED_STALE_STRINGS) {
    if (lowerAll.includes(term)) {
      problems.push(`${relPath}: contains forbidden stale copy "${term}".`);
    }
  }

  const liveAppStoreIds = new Set(
    Object.values(apps)
      .filter((app) => app.status === 'live' && typeof app.appStoreId === 'string' && app.appStoreId.trim())
      .map((app) => app.appStoreId.trim()),
  );

  for (const link of extractAppStoreLinks(visible)) {
    if (!link.appStoreId || !liveAppStoreIds.has(link.appStoreId)) {
      problems.push(
        `${relPath}: links to non-live or unknown App Store URL "${link.url}".`,
      );
    }
  }

  const allAllowedPrices = new Set(
    Object.values(apps).flatMap((app) => app.livePrices.map((p) => normalizePriceToken(p))),
  );
  const seenRootPrices = new Set();
  for (const price of extractPrices(normalized)) {
    if (!allAllowedPrices.has(price) && !seenRootPrices.has(price)) {
      seenRootPrices.add(price);
      problems.push(
        `${relPath}: contains unlisted price "${price}".`,
      );
    }
  }

  // Per-app JSX card/block checks (primarily for app/page.tsx project cards).
  const blocks = extractSingleAppBlocks(visible, apps);
  for (const block of blocks) {
    const label = `${relPath} (${block.app.name} card)`;
    const blockNormalized = normalizeCopyText(block.text);
    const blockLower = blockNormalized.toLowerCase();

    checkAppStoreLinksForApp(label, block.app, block.text, problems, { requireLink: false });
    checkAllowedPrices(label, block.app, blockNormalized, problems);

    if (block.app.status === 'live') {
      const staleTerms = buildStaleTermMap(block.app, { includeWaitlistWord: true });
      for (const [needle, originalLabel] of staleTerms.entries()) {
        if (blockLower.includes(needle)) {
          problems.push(
            `${label}: live app "${block.app.name}" contains forbidden stale copy "${originalLabel}".`,
          );
        }
      }
    }
  }

  // Sentence/clause checks for metadata descriptions and shared prose (e.g. app/layout.tsx and
  // app/page.tsx About copy) where live apps are named outside a single-app card.
  // Preserve decimal points inside numbers (such as £7.99) by splitting on newlines, !/?, or
  // periods followed by whitespace, closing punctuation or end-of-line rather than a digit.
  const withoutTags = visible.replace(/<[^>]+>/g, '\n');
  const clauses = withoutTags
    .split(/(?:\r?\n|[!?]+|\.(?!\d)(?=\s|$|["')\]}]))+/)
    .map((part) => normalizeCopyText(part))
    .filter(Boolean);

  for (const clause of clauses) {
    const mentioned = findMentionedApps(clause, apps);
    if (mentioned.length === 0) continue;
    const hasWaitlistApp = mentioned.some(([, app]) => app.status !== 'live');
    if (hasWaitlistApp) continue;

    const clauseLower = clause.toLowerCase();
    for (const [, app] of mentioned) {
      const staleTerms = buildStaleTermMap(app, { includeWaitlistWord: true });
      for (const [needle, originalLabel] of staleTerms.entries()) {
        if (clauseLower.includes(needle)) {
          problems.push(
            `${relPath}: live app "${app.name}" mention contains forbidden stale copy "${originalLabel}".`,
          );
        }
      }
    }

    const allowedForClause = new Set(
      mentioned.flatMap(([, app]) => app.livePrices.map((p) => normalizePriceToken(p))),
    );
    const appNames = mentioned.map(([, app]) => app.name).join(', ');
    for (const price of extractPrices(clause)) {
      if (!allowedForClause.has(price)) {
        problems.push(
          `${relPath}: mention of "${appNames}" contains unlisted price "${price}".`,
        );
      }
    }
  }
}

/**
 * Runs all static public copy and app-fact checks against `rootDir`.
 * Returns `{ ok, problems, checkedApps, checkedPublicFiles }`.
 */
export function checkPublicCopy(rootDir) {
  const facts = loadAppFacts(rootDir);
  const problems = [];
  const checkedApps = [];

  for (const [slug, app] of Object.entries(facts.apps)) {
    checkedApps.push(slug);
    const mainPageAbs = path.join(rootDir, app.pagePath);
    if (!existsSync(mainPageAbs)) {
      problems.push(`${slug}: declared pagePath "${app.pagePath}" does not exist.`);
      continue;
    }

    const appFiles = collectAppFiles(rootDir, app);
    for (const relPath of appFiles) {
      const { visible, normalized } = readPublicFile(path.join(rootDir, relPath));
      const isMainPage = relPath === app.pagePath;

      checkAppStoreLinksForApp(relPath, app, visible, problems, {
        requireLink: isMainPage && app.status === 'live',
      });
      checkAllowedPrices(relPath, app, normalized, problems);

      if (app.status === 'live') {
        const staleTerms = buildStaleTermMap(app);
        const lower = normalized.toLowerCase();
        for (const [needle, originalLabel] of staleTerms.entries()) {
          if (lower.includes(needle)) {
            problems.push(
              `${relPath}: live app "${app.name}" contains forbidden stale copy "${originalLabel}".`,
            );
          }
        }
      }
    }
  }

  for (const rootRelPath of ['app/page.tsx', 'app/layout.tsx']) {
    checkRootFileAgainstFacts(rootDir, rootRelPath, facts.apps, problems);
  }

  const publicFiles = collectPublicFiles(rootDir);
  for (const relPath of publicFiles) {
    const { visible, normalized } = readPublicFile(path.join(rootDir, relPath));
    const renderedNormalized = normalizeCopyText(flattenInlineMarkup(relPath, visible));
    for (const { label, pattern } of INTERNAL_LEAK_PATTERNS) {
      if (pattern.test(normalized) || pattern.test(renderedNormalized)) {
        problems.push(`${relPath}: leaks internal decision or lore phrase "${label}".`);
      }
    }
    for (const { label, pattern } of QA_META_LEAK_PATTERNS) {
      if (pattern.test(normalized) || pattern.test(renderedNormalized)) {
        problems.push(`${relPath}: leaks internal QA or shopping-guide meta phrase "${label}".`);
      }
    }
    for (const { label, pattern } of BANNED_AI_CLICHE_PATTERNS) {
      if (pattern.test(normalized) || pattern.test(renderedNormalized)) {
        problems.push(`${relPath}: contains banned AI marketing cliche "${label}".`);
      }
    }
    if (!isPrivacyPublicPath(relPath)) {
      for (const { label, pattern } of PRIVACY_JARGON_PATTERNS) {
        if (pattern.test(normalized) || pattern.test(renderedNormalized)) {
          problems.push(`${relPath}: contains privacy engineering jargon "${label}" outside /privacy.`);
        }
      }
    }
    const customerChunks = extractCustomerFacingChunks(relPath, visible);
    for (const { label, pattern } of CODE_IDENTIFIER_LEAK_PATTERNS) {
      if (customerChunks.some((chunk) => pattern.test(chunk))) {
        problems.push(`${relPath}: leaks internal code identifier "${label}" into customer-facing copy.`);
      }
    }
    checkAffiliateDisclosures(relPath, visible, customerChunks, problems);
  }

  const uniqueProblems = [...new Set(problems)];

  return {
    ok: uniqueProblems.length === 0,
    problems: uniqueProblems,
    checkedApps,
    checkedPublicFiles: publicFiles.length,
  };
}

/** Resolves App Store Connect credentials from environment overrides or ~/.appstoreconnect. */
export function resolveAscCredentials(env = process.env, homeDir = os.homedir()) {
  const ascDir = env.ASC_CREDENTIALS_DIR || path.join(homeDir, '.appstoreconnect');
  const keyId = env.ASC_KEY_ID || DEFAULT_ASC_KEY_ID;
  const issuerIdPath = env.ASC_ISSUER_ID_PATH || path.join(ascDir, 'issuer_id');

  const keyCandidates = env.ASC_PRIVATE_KEY_PATH
    ? [env.ASC_PRIVATE_KEY_PATH]
    : [
        path.join(ascDir, 'private_keys', `AuthKey_${keyId}.p8`),
        path.join(ascDir, `AuthKey_${keyId}.p8`),
      ];
  const privateKeyPath = keyCandidates.find((candidate) => existsSync(candidate)) || null;

  if (!existsSync(issuerIdPath) || !privateKeyPath) {
    return {
      available: false,
      reason: `credentials not found (expected issuer_id and AuthKey_${keyId}.p8 in ${ascDir})`,
    };
  }

  const issuerId = readFileSync(issuerIdPath, 'utf8').trim();
  const privateKey = readFileSync(privateKeyPath, 'utf8');
  if (!issuerId || !privateKey.trim()) {
    return {
      available: false,
      reason: 'issuer_id or private key file is empty',
    };
  }

  return {
    available: true,
    issuerId,
    keyId,
    privateKey,
  };
}

/** Signs a short-lived ES256 JWT for the App Store Connect REST API using Node built-in crypto. */
export function createAscJwt({ issuerId, keyId, privateKey }, nowSeconds = Math.floor(Date.now() / 1000)) {
  const encode = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const header = encode({ alg: 'ES256', kid: keyId, typ: 'JWT' });
  const payload = encode({
    iss: issuerId,
    iat: nowSeconds,
    exp: nowSeconds + 300,
    aud: 'appstoreconnect-v1',
  });
  const signingInput = `${header}.${payload}`;
  const signature = crypto
    .sign('sha256', Buffer.from(signingInput), {
      key: privateKey,
      dsaEncoding: 'ieee-p1363',
    })
    .toString('base64url');
  return `${signingInput}.${signature}`;
}

/**
 * Verifies live App Store Connect app statuses against content/app-facts.json.
 * Skips gracefully when ASC credentials are absent (e.g. in GitHub CI).
 */
export async function verifyAscStatuses(rootDir, options = {}) {
  const {
    env = process.env,
    homeDir = os.homedir(),
    fetchImpl = globalThis.fetch,
    credentialsOverride = null,
  } = options;

  const credentials = credentialsOverride ?? resolveAscCredentials(env, homeDir);
  if (!credentials.available) {
    return {
      ok: true,
      skipped: true,
      reason: credentials.reason,
      checked: [],
      problems: [],
    };
  }

  const facts = loadAppFacts(rootDir);
  const jwt = credentials.jwt ?? createAscJwt(credentials);
  const problems = [];
  const checked = [];

  for (const [slug, app] of Object.entries(facts.apps)) {
    if (typeof app.appStoreId !== 'string' || !app.appStoreId.trim()) {
      continue;
    }

    const url =
      `https://api.appstoreconnect.apple.com/v1/apps/${encodeURIComponent(app.appStoreId)}` +
      '?include=appStoreVersions&fields[apps]=name,bundleId&fields[appStoreVersions]=versionString,appStoreState,platform';

    let response;
    try {
      response = await fetchImpl(url, {
        headers: {
          Authorization: `Bearer ${jwt}`,
          Accept: 'application/json',
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      problems.push(`ASC check failed for ${app.name} (${app.appStoreId}): ${message}`);
      continue;
    }

    if (!response.ok) {
      problems.push(`ASC API returned HTTP ${response.status} for ${app.name} (${app.appStoreId}).`);
      continue;
    }

    const payload = await response.json();
    const versions = (Array.isArray(payload.included) ? payload.included : [])
      .filter((item) => item && item.type === 'appStoreVersions')
      .map((item) => ({
        version: item.attributes?.versionString ?? 'unknown',
        state: item.attributes?.appStoreState ?? 'UNKNOWN',
      }));

    const isLiveInAsc = versions.some((version) => LIVE_ASC_STATES.has(version.state));
    const expectedLive = app.status === 'live';

    checked.push({
      slug,
      name: app.name,
      appStoreId: app.appStoreId,
      expectedStatus: app.status,
      isLiveInAsc,
      versions,
    });

    const stateSummary = versions.map((v) => `${v.version}:${v.state}`).join(', ') || 'no versions';
    if (expectedLive && !isLiveInAsc) {
      problems.push(
        `ASC mismatch for ${app.name} (${app.appStoreId}): content/app-facts.json says "live", but ASC has no live version (${stateSummary}).`,
      );
    } else if (!expectedLive && isLiveInAsc) {
      problems.push(
        `ASC mismatch for ${app.name} (${app.appStoreId}): content/app-facts.json says "${app.status}", but ASC shows a live version (${stateSummary}).`,
      );
    }
  }

  return {
    ok: problems.length === 0,
    skipped: false,
    checked,
    problems,
  };
}

function parseCliArgs(argv) {
  let verifyAsc = false;
  let rootDir = fileURLToPath(new URL('..', import.meta.url));
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--verify-asc') {
      verifyAsc = true;
    } else if (arg === '--root' && argv[i + 1]) {
      rootDir = path.resolve(argv[i + 1]);
      i++;
    } else if (arg.startsWith('--root=')) {
      rootDir = path.resolve(arg.slice('--root='.length));
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { verifyAsc, rootDir };
}

async function main() {
  const { verifyAsc, rootDir } = parseCliArgs(process.argv.slice(2));
  const copyResult = checkPublicCopy(rootDir);
  const allProblems = [...copyResult.problems];

  let ascResult = null;
  if (verifyAsc) {
    ascResult = await verifyAscStatuses(rootDir);
    allProblems.push(...ascResult.problems);
  }

  if (allProblems.length > 0) {
    console.error('Public copy gate failed:\n');
    for (const problem of allProblems) {
      console.error(`  - ${problem}`);
    }
    process.exit(1);
  }

  console.log(
    `Public copy gate passed (${copyResult.checkedApps.length} apps, ${copyResult.checkedPublicFiles} public files checked).`,
  );

  if (ascResult) {
    if (ascResult.skipped) {
      console.log(`ASC verification skipped: ${ascResult.reason}.`);
    } else {
      for (const entry of ascResult.checked) {
        const summary = entry.versions.map((v) => `${v.version}:${v.state}`).join(', ') || 'no versions';
        console.log(
          `ASC verified: ${entry.name} (${entry.appStoreId}) matches "${entry.expectedStatus}" [${summary}].`,
        );
      }
    }
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
