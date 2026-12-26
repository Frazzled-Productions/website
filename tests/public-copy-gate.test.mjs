// Tests for the Live ASC Fact & Public Copy Gate (content/app-facts.json and
// scripts/check-public-copy.mjs). Covers passing real pages, failing-first negative fixtures,
// ASC verification logic (including graceful CI skip without keys) and CI wiring.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BANNED_AI_CLICHE_PATTERNS,
  INTERNAL_LEAK_PATTERNS,
  checkPublicCopy,
  loadAppFacts,
  verifyAscStatuses,
} from '../scripts/check-public-copy.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'scripts', 'check-public-copy.mjs');

function runGateCli(rootDir, extraArgs = [], extraEnv = {}) {
  const result = spawnSync(
    process.execPath,
    [SCRIPT_PATH, '--root', rootDir, ...extraArgs],
    {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      env: { ...process.env, ...extraEnv },
    },
  );
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

function withFixtureRepo(overrides = {}, fn) {
  const baseFacts = readFileSync(path.join(REPO_ROOT, 'content', 'app-facts.json'), 'utf8');
  const files = {
    'content/app-facts.json': baseFacts,
    'app/page.tsx': `export default function Home() {
      return <main><h1>Frazzled Productions</h1></main>;
    }\n`,
    'app/roast-conductor/page.tsx': `export default function RoastConductorPage() {
      return (
        <main>
          <h1>Roast Conductor</h1>
          <a href="https://apps.apple.com/app/id6821368790">On the App Store</a>
          <p>Free up to four dishes. Single £4.99 unlock.</p>
        </main>
      );
    }\n`,
    'app/loop-year/page.tsx': `export default function LoopYearPage() {
      return (
        <main>
          <h1>Loop Year</h1>
          <a href="https://apps.apple.com/app/id6821422004">Download on the App Store</a>
          <p>Your first 31 rows are free. Pay £7.99 a year or £19.99 once for lifetime access.</p>
        </main>
      );
    }\n`,
    'app/koinori/page.tsx': `export default function KoinoriPage() {
      return (
        <main>
          <h1>Koinori</h1>
          <p>A Japanese course for iPhone with a rather pompous dragon.</p>
          <a href="https://koinori.com/?ref=studio-site">Join the waitlist</a>
        </main>
      );
    }\n`,
    'app/fan-projects/page.tsx': `// Internal engineering note referencing ops ADR 0002 must not trigger public copy checks.
    export default function FanProjectsPage() {
      return (
        <main>
          <h1>Fan projects</h1>
          <a href="https://pokememory.com">Poké Memory</a>
          <p>A free memory game for fans.</p>
        </main>
      );
    }\n`,
    ...overrides,
  };

  const dir = mkdtempSync(path.join(tmpdir(), 'public-copy-gate-'));
  try {
    for (const [relPath, content] of Object.entries(files)) {
      if (content === null) continue;
      const absPath = path.join(dir, relPath);
      mkdirSync(path.dirname(absPath), { recursive: true });
      writeFileSync(absPath, content, 'utf8');
    }
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// --- Real repository checks --------------------------------------------------------------------

test('app-facts.json declares the canonical facts for all four products', () => {
  const facts = loadAppFacts(REPO_ROOT);

  assert.equal(facts.apps['roast-conductor'].appStoreId, '6821368790');
  assert.equal(facts.apps['roast-conductor'].status, 'live');
  assert.equal(facts.apps['roast-conductor'].pricing.unlockPriceGbp, '£4.99');
  assert.match(facts.apps['roast-conductor'].pricing.freeTier, /4 dishes/i);
  assert.ok(facts.apps['roast-conductor'].forbiddenStaleStrings.includes('coming soon'));

  assert.equal(facts.apps['loop-year'].appStoreId, '6821422004');
  assert.equal(facts.apps['loop-year'].status, 'live');
  assert.match(facts.apps['loop-year'].pricing.freeTier, /31 free rows/i);
  assert.equal(facts.apps['loop-year'].pricing.annualPriceGbp, '£7.99/yr');
  assert.equal(facts.apps['loop-year'].pricing.lifetimePriceGbp, '£19.99');
  assert.deepEqual(facts.apps['loop-year'].pricing.familySharing, {
    annual: true,
    lifetime: true,
  });
  assert.ok(facts.apps['loop-year'].forbiddenStaleStrings.includes('coming soon'));
  assert.ok(facts.apps['loop-year'].forbiddenStaleStrings.includes('£2.99'));

  assert.equal(facts.apps.koinori.appStoreId, '6785866296');
  assert.equal(facts.apps.koinori.status, 'waitlist');

  assert.equal(facts.apps['poke-memory'].status, 'live');
  assert.equal(facts.apps['poke-memory'].category, 'fan_project');
  assert.equal(facts.apps['poke-memory'].pricing.model, 'free');
});

test('real site passes the public copy gate via CLI', () => {
  const res = runGateCli(REPO_ROOT);
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /Public copy gate passed \(4 apps,/);
});

test('real site skips --verify-asc gracefully when ASC credentials are absent (CI mode)', () => {
  const missingDir = path.join(tmpdir(), `missing-asc-${Date.now()}`);
  const res = runGateCli(REPO_ROOT, ['--verify-asc'], {
    ASC_CREDENTIALS_DIR: missingDir,
    ASC_ISSUER_ID_PATH: '',
    ASC_PRIVATE_KEY_PATH: '',
  });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /Public copy gate passed/);
  assert.match(res.stdout, /ASC verification skipped:/);
});

// --- Clean fixture baseline --------------------------------------------------------------------

test('clean synthetic fixture passes and ignores source comments like // ops ADR 0002', () => {
  withFixtureRepo({}, (dir) => {
    const res = runGateCli(dir);
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /Public copy gate passed/);
  });
});

// --- Failing-first negative fixtures -----------------------------------------------------------

test('fails when a live app page contains stale "coming soon" copy', () => {
  withFixtureRepo(
    {
      'app/loop-year/page.tsx': `export default function LoopYearPage() {
        return (
          <main>
            <a href="https://apps.apple.com/app/id6821422004">App Store</a>
            <p>Coming\n soon to iPhone.</p>
          </main>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/loop-year\/page\.tsx: live app "Loop Year" contains forbidden stale copy "coming soon"/);
    },
  );
});

test('fails when a Loop Year page contains stale "£2.99" pricing', () => {
  withFixtureRepo(
    {
      'app/loop-year/terms/page.tsx': `export default function LoopYearTermsPage() {
        return <article><p>A single £2.99 purchase unlocks everything.</p></article>;
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/loop-year\/terms\/page\.tsx: live app "Loop Year" contains forbidden stale copy "£2\.99"/);
    },
  );
});

test('fails when a live app page omits its live App Store ID link', () => {
  withFixtureRepo(
    {
      'app/roast-conductor/page.tsx': `export default function RoastConductorPage() {
        return <main><h1>Roast Conductor</h1><p>Available on iPhone.</p></main>;
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/roast-conductor\/page\.tsx: live app "Roast Conductor" is missing its App Store link for id6821368790/);
    },
  );
});

test('fails when any public page leaks "koi do not turn into dragons" or other internal decisions/lore negations', () => {
  for (const { label } of INTERNAL_LEAK_PATTERNS) {
    const samplePhrase = label === 'ADR 00' ? 'See ADR 0004 for details.' : `Note: ${label}.`;
    withFixtureRepo(
      {
        'app/koinori/page.tsx': `export default function KoinoriPage() {
          return <main><p>${samplePhrase}</p></main>;
        }\n`,
      },
      (dir) => {
        const res = runGateCli(dir);
        assert.equal(res.status, 1, `expected failure for leaked phrase "${label}"`);
        assert.match(res.stderr, new RegExp(`app/koinori/page\\.tsx: leaks internal decision or lore phrase "${label}"`));
      },
    );
  }
});

test('fails when any public page contains a banned AI marketing cliche', () => {
  for (const { label } of BANNED_AI_CLICHE_PATTERNS) {
    withFixtureRepo(
      {
        'app/page.tsx': `export default function Home() {
          return <main><p>Our apps are ${label} everyday life.</p></main>;
        }\n`,
      },
      (dir) => {
        const res = runGateCli(dir);
        assert.equal(res.status, 1, `expected failure for AI cliche "${label}"`);
        assert.match(res.stderr, new RegExp(`app/page\\.tsx: contains banned AI marketing cliche "${label}"`));
      },
    );
  }
});

test('fails when a public markdown guide leaks banned lore or stale Loop Year pricing', () => {
  withFixtureRepo(
    {
      'content/koinori/guides/sample.md': '# Sample\n\nRemember, koi do not turn into dragons in this pond.\n',
      'content/loop-year/guides/sample.md': '# Sample\n\nUnlock for £2.99 once.\n',
    },
    (dir) => {
      const result = checkPublicCopy(dir);
      assert.equal(result.ok, false);
      assert.ok(result.problems.some((p) => p.includes('content/koinori/guides/sample.md') && p.includes('koi do not turn into dragons')));
      assert.ok(result.problems.some((p) => p.includes('content/loop-year/guides/sample.md') && p.includes('£2.99')));
    },
  );
});

// --- ASC verification unit tests (mocked fetch, offline) ---------------------------------------

function makeMockFetch(statesById) {
  return async (url) => {
    const match = url.match(/\/v1\/apps\/([^?]+)/);
    const id = match ? decodeURIComponent(match[1]) : '';
    const versions = statesById[id];
    if (!versions) {
      return { ok: false, status: 404, async json() { return {}; } };
    }
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          data: { id, type: 'apps', attributes: { name: id } },
          included: versions.map(([versionString, appStoreState]) => ({
            type: 'appStoreVersions',
            attributes: { versionString, appStoreState, platform: 'IOS' },
          })),
        };
      },
    };
  };
}

test('verifyAscStatuses passes when live and waitlist apps match App Store Connect', async () => {
  const result = await verifyAscStatuses(REPO_ROOT, {
    credentialsOverride: { available: true, jwt: 'test-jwt' },
    fetchImpl: makeMockFetch({
      '6821368790': [['1.0.4', 'READY_FOR_SALE']],
      '6821422004': [
        ['1.1', 'WAITING_FOR_REVIEW'],
        ['1.0.1', 'READY_FOR_SALE'],
      ],
      '6785866296': [['1.0', 'PREPARE_FOR_SUBMISSION']],
    }),
  });

  assert.equal(result.ok, true, result.problems.join('\n'));
  assert.equal(result.skipped, false);
  assert.equal(result.checked.length, 3);
});

test('verifyAscStatuses fails when ASC status disagrees with content/app-facts.json', async () => {
  const result = await verifyAscStatuses(REPO_ROOT, {
    credentialsOverride: { available: true, jwt: 'test-jwt' },
    fetchImpl: makeMockFetch({
      '6821368790': [['1.0.4', 'READY_FOR_SALE']],
      '6821422004': [['1.1', 'PREPARE_FOR_SUBMISSION']],
      '6785866296': [['1.0', 'READY_FOR_SALE']],
    }),
  });

  assert.equal(result.ok, false);
  assert.ok(result.problems.some((p) => p.includes('Loop Year') && p.includes('no live version')));
  assert.ok(result.problems.some((p) => p.includes('Koinori') && p.includes('shows a live version')));
});

test('verifyAscStatuses skips gracefully when credentials are unavailable', async () => {
  const result = await verifyAscStatuses(REPO_ROOT, {
    env: { ASC_CREDENTIALS_DIR: path.join(tmpdir(), `no-asc-dir-${Date.now()}`) },
  });
  assert.equal(result.ok, true);
  assert.equal(result.skipped, true);
  assert.match(result.reason, /credentials not found/);
});

// --- Wiring checks -----------------------------------------------------------------------------

test('package.json and CI wire scripts/check-public-copy.mjs into test and CI runs', () => {
  const pkg = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts['check:copy'], 'node scripts/check-public-copy.mjs');
  assert.match(pkg.scripts.test, /tests\/\*\.test\.mjs/);
  assert.match(pkg.scripts.test, /check:copy/);

  const ci = readFileSync(path.join(REPO_ROOT, '.github', 'workflows', 'ci.yml'), 'utf8');
  assert.match(ci, /npm run check:copy/);
  assert.match(ci, /npm test/);
});
