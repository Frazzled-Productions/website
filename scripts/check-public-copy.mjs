// Verifies public copy and app facts against content/app-facts.json.
//
// Checks:
//   1. Every app in content/app-facts.json has its product page; live apps with an App Store ID
//      must link to that live App Store ID and must not contain "coming soon" or any forbidden
//      stale string (such as an old price) on any of their pages or guides.
//   2. No public page, layout, component or guide leaks internal-decision / lore negations or
//      banned AI marketing cliches.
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
];

const CODE_EXTENSIONS = new Set(['.tsx', '.ts', '.jsx', '.js']);
const PAGE_BASENAMES = new Set(['page.tsx', 'page.ts', 'page.jsx', 'page.js']);
const PUBLIC_BASENAMES = new Set([
  'page.tsx',
  'page.ts',
  'page.jsx',
  'page.js',
  'layout.tsx',
  'layout.ts',
  'layout.jsx',
  'layout.js',
]);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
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
  }
  return parsed;
}

/** Collects all files belonging to a specific app (product page, subpages, guides). */
function collectAppFiles(rootDir, app) {
  const files = new Set();
  if (existsSync(path.join(rootDir, app.pagePath))) {
    files.add(app.pagePath);
  }
  if (typeof app.pagesDir === 'string' && app.pagesDir.trim()) {
    for (const rel of walkFiles(rootDir, app.pagesDir, (_rel, name) => PAGE_BASENAMES.has(name))) {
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

/** Collects all public pages, layouts, shared UI components and markdown guides across the repo. */
export function collectPublicFiles(rootDir) {
  const files = new Set();
  for (const rel of walkFiles(rootDir, 'app', (relPath, name) => {
    if (relPath.startsWith('app/api/') || relPath.startsWith('app/monitoring/') || relPath.startsWith('app/lib/')) {
      return false;
    }
    if (relPath.startsWith('app/components/')) {
      return CODE_EXTENSIONS.has(path.extname(name).toLowerCase());
    }
    return PUBLIC_BASENAMES.has(name);
  })) {
    files.add(rel);
  }
  for (const rel of walkFiles(rootDir, 'content', (_rel, name) => name.endsWith('.md'))) {
    files.add(rel);
  }
  return [...files].sort();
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

    const mainPage = readPublicFile(mainPageAbs);
    if (app.status === 'live') {
      if (typeof app.appStoreId === 'string' && app.appStoreId.trim()) {
        const linkRegex = new RegExp(
          `https://apps\\.apple\\.com/[^"'\\s<>]*id${escapeRegex(app.appStoreId)}\\b`,
          'i',
        );
        if (!linkRegex.test(mainPage.visible)) {
          problems.push(
            `${app.pagePath}: live app "${app.name}" is missing its App Store link for id${app.appStoreId}.`,
          );
        }
      }

      const staleTerms = new Map();
      staleTerms.set('coming soon', 'coming soon');
      for (const term of app.forbiddenStaleStrings) {
        if (typeof term !== 'string' || !term.trim()) continue;
        const normalizedTerm = normalizeCopyText(term).toLowerCase();
        if (!staleTerms.has(normalizedTerm)) {
          staleTerms.set(normalizedTerm, term);
        }
      }

      for (const relPath of collectAppFiles(rootDir, app)) {
        const { normalized } = readPublicFile(path.join(rootDir, relPath));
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

  const publicFiles = collectPublicFiles(rootDir);
  for (const relPath of publicFiles) {
    const { normalized } = readPublicFile(path.join(rootDir, relPath));
    for (const { label, pattern } of INTERNAL_LEAK_PATTERNS) {
      if (pattern.test(normalized)) {
        problems.push(`${relPath}: leaks internal decision or lore phrase "${label}".`);
      }
    }
    for (const { label, pattern } of BANNED_AI_CLICHE_PATTERNS) {
      if (pattern.test(normalized)) {
        problems.push(`${relPath}: contains banned AI marketing cliche "${label}".`);
      }
    }
  }

  return {
    ok: problems.length === 0,
    problems,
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
