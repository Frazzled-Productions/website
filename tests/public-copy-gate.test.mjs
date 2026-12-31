// Tests for the Live ASC Fact & Public Copy Gate (content/app-facts.json and
// scripts/check-public-copy.mjs). Covers passing real pages, independent hardcoded failing-first
// negative fixtures (never derived from production rule lists), ASC verification logic (including
// graceful CI skip without keys) and CI wiring.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  checkPublicCopy,
  collectPublicFiles,
  loadAppFacts,
  verifyAscStatuses,
} from '../scripts/check-public-copy.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'scripts', 'check-public-copy.mjs');

// Independent hardcoded regression fixtures (deliberately not imported from production lists
// so deleting a rule from scripts/check-public-copy.mjs immediately breaks these tests).
const HARDCODED_INTERNAL_LEAKS = [
  { expectedLabel: 'koi do not become dragons', sample: 'Remember: koi do not become dragons.' },
  { expectedLabel: 'koi do not turn into dragons', sample: 'Lore note: koi do not turn into dragons.' },
  { expectedLabel: 'koi become dragons', sample: 'Legend says koi become dragons over time.' },
  { expectedLabel: 'ratified', sample: 'This design was ratified last week.' },
  { expectedLabel: 'comedy pivot', sample: 'After the comedy pivot, the tone shifted.' },
  { expectedLabel: 'brand board', sample: 'Approved by the brand board.' },
  { expectedLabel: 'ADR 00', sample: 'See ADR 0004 for the decision.' },
];

const HARDCODED_AI_CLICHES = [
  'crafted with intention',
  'elevate your',
  'unlock the power of',
  'bespoke experience',
  'reimagined for',
  'thoughtfully curated',
  'hand-picked',
  'seasoned pro',
  'designed to help you',
  'game-changer',
  'effortless',
  'heirloom',
  'whether you are a beginner',
];

const HARDCODED_QA_META_LEAKS = [
  { expectedLabel: 'verified product page', sample: 'Every item links to its verified UK product page.' },
  { expectedLabel: 'verified product page', sample: 'Open the verified US product page directly.' },
  { expectedLabel: 'goes straight to', sample: 'Every link goes straight to Amazon.' },
  { expectedLabel: 'direct product link/page', sample: 'We only use direct product links on this list.' },
  { expectedLabel: 'live-verified', sample: 'All items are live-verified before publication.' },
  { expectedLabel: 'in-stock verified', sample: 'Each yarn ball is in-stock verified.' },
  { expectedLabel: 'checked in stock', sample: 'Prices and links were checked in stock this morning.' },
  { expectedLabel: 'no search pages', sample: 'There are no search pages in this kit.' },
  { expectedLabel: 'approved retailer', sample: 'Every pick uses an approved retailer.' },
  { expectedLabel: 'applied-for retailer', sample: 'We include applied-for retailers too.' },
  { expectedLabel: 'affiliate partner', sample: 'Our affiliate partners carry these hooks.' },
  { expectedLabel: 'curated affiliate', sample: 'Browse our curated affiliate picks below.' },
  { expectedLabel: 'apples-to-apples', sample: 'Strictly apples-to-apples picks across every tier.' },
  { expectedLabel: 'single-tool', sample: 'We keep single-tool picks separate from sets.' },
  { expectedLabel: 'tiering', sample: 'Strict tiering keeps prices fair.' },
  { expectedLabel: 'equal first-class', sample: 'Equal first-class starter kits for crocheters and knitters.' },
  { expectedLabel: 'never a single-colour pack', sample: 'Every pack is mixed (never a single-colour bulk pack).' },
];

const HARDCODED_PRIVACY_JARGON = [
  { expectedLabel: 'cookieless', sample: 'Switch regions with our cookieless toggle.' },
  { expectedLabel: 'zero-PII', sample: 'Outbound buttons send zero-PII telemetry.' },
  { expectedLabel: 'no cookies or localStorage', sample: 'This switcher uses no cookies or localStorage.' },
];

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
    'app/layout.tsx': `export const metadata = {
      title: "Frazzled Productions",
      description: "Independent software studio making Roast Conductor for iPhone and iPad and Loop Year for iPhone.",
    };
    export default function RootLayout({ children }: { children: unknown }) {
      return <html><body>{children}</body></html>;
    }\n`,
    'app/global-error.tsx': `export default function GlobalError() {
      return <html><body><h1>Something went wrong</h1><a href="/">Home</a></body></html>;
    }\n`,
    'app/page.tsx': `export default function Home() {
      return (
        <main>
          <h1>Frazzled Productions</h1>
          <p>Currently shipping Roast Conductor on iPhone and iPad. Loop Year is available on iPhone too.</p>
          <a data-brand="roast" href="/roast-conductor">
            <h3>Roast Conductor</h3>
            <span>Live</span>
          </a>
          <article data-brand="loop">
            <h3><a href="/loop-year">Loop Year</a></h3>
            <span>Live</span>
            <a href="https://apps.apple.com/app/id6821422004">Download on the App Store</a>
          </article>
          <a data-brand="pond" href="https://koinori.com/?ref=studio-home">
            <h3>Koinori</h3>
            <span>Waitlist</span>
            <p>Not out yet: join the waitlist.</p>
          </a>
        </main>
      );
    }\n`,
    'app/roast-conductor/page.tsx': `export default function RoastConductorPage() {
      return (
        <main>
          <h1>Roast Conductor</h1>
          <a href="https://apps.apple.com/app/id6821368790">On the App Store</a>
          <p>Free up to four dishes. Single £4.99 unlock ($4.99 in the US).</p>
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

test('app-facts.json declares the canonical facts and livePrices for all four products', () => {
  const facts = loadAppFacts(REPO_ROOT);

  assert.equal(facts.apps['roast-conductor'].appStoreId, '6821368790');
  assert.equal(facts.apps['roast-conductor'].status, 'live');
  assert.deepEqual(facts.apps['roast-conductor'].livePrices, ['£4.99', '$4.99']);
  assert.equal(facts.apps['roast-conductor'].pricing.unlockPriceGbp, '£4.99');
  assert.match(facts.apps['roast-conductor'].pricing.freeTier, /4 dishes/i);
  assert.ok(facts.apps['roast-conductor'].forbiddenStaleStrings.includes('coming soon'));

  assert.equal(facts.apps['loop-year'].appStoreId, '6821422004');
  assert.equal(facts.apps['loop-year'].status, 'live');
  assert.deepEqual(facts.apps['loop-year'].livePrices, ['£7.99', '£19.99']);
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
  assert.deepEqual(facts.apps.koinori.livePrices, []);

  assert.equal(facts.apps['poke-memory'].status, 'live');
  assert.equal(facts.apps['poke-memory'].category, 'fan_project');
  assert.equal(facts.apps['poke-memory'].pricing.model, 'free');
  assert.deepEqual(facts.apps['poke-memory'].livePrices, []);
});

test('real site passes the public copy gate via CLI and scans app/global-error.tsx and app/lib/affiliate-resources.ts', () => {
  const publicFiles = collectPublicFiles(REPO_ROOT);
  assert.ok(publicFiles.includes('app/global-error.tsx'), 'app/global-error.tsx must be scanned');
  assert.ok(publicFiles.includes('app/page.tsx'), 'app/page.tsx must be scanned');
  assert.ok(publicFiles.includes('app/layout.tsx'), 'app/layout.tsx must be scanned');
  assert.ok(
    publicFiles.includes('app/lib/affiliate-resources.ts'),
    'app/lib/affiliate-resources.ts must be scanned',
  );
  assert.ok(
    publicFiles.includes('app/components/KitBrowser.tsx'),
    'app/components/KitBrowser.tsx must be scanned',
  );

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

// --- Failing-first negative fixtures: stale copy & homepage/layout coverage --------------------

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

test('fails when Loop Year home card on app/page.tsx says "Coming soon", "Waitlist", or stale price', () => {
  withFixtureRepo(
    {
      'app/page.tsx': `export default function Home() {
        return (
          <main>
            <article data-brand="loop">
              <h3><a href="/loop-year">Loop Year</a></h3>
              <span>Coming soon</span>
              <p>Unlock for £2.99.</p>
            </article>
            <a data-brand="pond" href="https://koinori.com/?ref=studio-home">
              <h3>Koinori</h3>
              <span>Waitlist</span>
              <p>Not out yet: join the waitlist.</p>
            </a>
          </main>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/page\.tsx \(Loop Year card\): live app "Loop Year" contains forbidden stale copy "coming soon"/);
      assert.match(res.stderr, /app\/page\.tsx \(Loop Year card\): live app "Loop Year" contains forbidden stale copy "£2\.99"/);
    },
  );

  withFixtureRepo(
    {
      'app/page.tsx': `export default function Home() {
        return (
          <main>
            <article data-brand="loop">
              <h3><a href="/loop-year">Loop Year</a></h3>
              <span>Waitlist</span>
              <p>Not out yet.</p>
            </article>
            <a data-brand="pond" href="https://koinori.com/?ref=studio-home">
              <h3>Koinori</h3>
              <span>Waitlist</span>
              <p>Not out yet: join the waitlist.</p>
            </a>
          </main>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/page\.tsx \(Loop Year card\): live app "Loop Year" contains forbidden stale copy "waitlist"/);
      assert.match(res.stderr, /app\/page\.tsx \(Loop Year card\): live app "Loop Year" contains forbidden stale copy "not out yet"/);
    },
  );
});

test('fails when app/layout.tsx metadata carries stale claims or unlisted prices for live apps', () => {
  withFixtureRepo(
    {
      'app/layout.tsx': `export const metadata = {
        title: "Frazzled Productions",
        description: "Roast Conductor is live. Loop Year is coming soon for £8.99 a year.",
      };
      export default function RootLayout({ children }: { children: unknown }) {
        return <html><body>{children}</body></html>;
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/layout\.tsx:.*coming soon/);
      assert.match(res.stderr, /app\/layout\.tsx:.*unlisted price "£8\.99"/);
    },
  );
});

test('fails when a product layout file like app/loop-year/layout.tsx carries stale copy or unlisted prices', () => {
  withFixtureRepo(
    {
      'app/loop-year/layout.tsx': `export default function LoopYearLayout({ children }: { children: unknown }) {
        return (
          <div>
            <header><span>Coming soon for £8.99</span></header>
            <main>{children}</main>
          </div>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/loop-year\/layout\.tsx: live app "Loop Year" contains forbidden stale copy "coming soon"/);
      assert.match(res.stderr, /app\/loop-year\/layout\.tsx: app "Loop Year" contains unlisted price "£8\.99" \(allowed livePrices: £7\.99, £19\.99\)/);
    },
  );
});

test('preserves decimal prices in homepage and root layout prose (valid £7.99 passes, unlisted £8.99 fails as £8.99)', () => {
  withFixtureRepo(
    {
      'app/page.tsx': `export default function Home() {
        return (
          <main>
            <p>Loop Year costs £7.99 a year or £19.99 once. Roast Conductor is £4.99.</p>
          </main>
        );
      }\n`,
      'app/layout.tsx': `export const metadata = {
        title: "Frazzled Productions",
        description: "Loop Year costs £7.99 a year. Roast Conductor costs £4.99.",
      };
      export default function RootLayout({ children }: { children: unknown }) {
        return <html><body>{children}</body></html>;
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 0, res.stderr);
      assert.match(res.stdout, /Public copy gate passed/);
    },
  );

  withFixtureRepo(
    {
      'app/page.tsx': `export default function Home() {
        return (
          <main>
            <p>Loop Year costs £8.99 a year.</p>
          </main>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/page\.tsx:.*unlisted price "£8\.99"/);
      assert.doesNotMatch(res.stderr, /unlisted price "£8"/);
    },
  );
});

// --- Failing-first negative fixtures: app/global-error.tsx coverage ----------------------------

test('fails when app/global-error.tsx leaks an internal decision or banned AI cliche', () => {
  withFixtureRepo(
    {
      'app/global-error.tsx': `export default function GlobalError() {
        return (
          <html>
            <body>
              <h1>Something went wrong</h1>
              <p>Our bespoke experience was approved by the brand board.</p>
            </body>
          </html>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/global-error\.tsx: leaks internal decision or lore phrase "brand board"/);
      assert.match(res.stderr, /app\/global-error\.tsx: contains banned AI marketing cliche "bespoke experience"/);
    },
  );
});

// --- Failing-first negative fixtures: App Store URL checks -------------------------------------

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

test('fails when a live app page includes a wrong App Store ID alongside the valid URL', () => {
  withFixtureRepo(
    {
      'app/loop-year/page.tsx': `export default function LoopYearPage() {
        return (
          <main>
            <a href="https://apps.apple.com/app/id6821422004">Valid Loop Year link</a>
            <a href="https://apps.apple.com/app/id9999999999">Wrong CTA link</a>
            <p>Your first 31 rows are free. £7.99 a year or £19.99 lifetime.</p>
          </main>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(
        res.stderr,
        /app\/loop-year\/page\.tsx: live app "Loop Year" links to wrong App Store URL "https:\/\/apps\.apple\.com\/app\/id9999999999" \(expected id6821422004\)/,
      );
    },
  );
});

test('fails when a live app card on app/page.tsx links to another app ID or a waitlist app links to the App Store', () => {
  withFixtureRepo(
    {
      'app/page.tsx': `export default function Home() {
        return (
          <main>
            <article data-brand="loop">
              <h3><a href="/loop-year">Loop Year</a></h3>
              <a href="https://apps.apple.com/app/id6821368790">Wrong app ID on Loop Year card</a>
            </article>
          </main>
        );
      }\n`,
      'app/koinori/page.tsx': `export default function KoinoriPage() {
        return (
          <main>
            <a href="https://apps.apple.com/app/id6785866296">Premature App Store link</a>
          </main>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(
        res.stderr,
        /app\/page\.tsx \(Loop Year card\): live app "Loop Year" links to wrong App Store URL "https:\/\/apps\.apple\.com\/app\/id6821368790" \(expected id6821422004\)/,
      );
      assert.match(
        res.stderr,
        /app\/koinori\/page\.tsx: waitlist app "Koinori" must not link to App Store URL "https:\/\/apps\.apple\.com\/app\/id6785866296"/,
      );
    },
  );
});

// --- Failing-first negative fixtures: stale and unlisted prices --------------------------------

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
      assert.match(res.stderr, /app\/loop-year\/terms\/page\.tsx: app "Loop Year" contains unlisted price "£2\.99"/);
    },
  );
});

test('fails when an app page contains an unlisted wrong price like £8.99/year or £5.99', () => {
  withFixtureRepo(
    {
      'app/loop-year/page.tsx': `export default function LoopYearPage() {
        return (
          <main>
            <a href="https://apps.apple.com/app/id6821422004">Download on the App Store</a>
            <p>Your first 31 rows are free. Full access is £8.99/year or £19.99 lifetime.</p>
          </main>
        );
      }\n`,
      'app/roast-conductor/page.tsx': `export default function RoastConductorPage() {
        return (
          <main>
            <a href="https://apps.apple.com/app/id6821368790">On the App Store</a>
            <p>Unlock everything for £5.99.</p>
          </main>
        );
      }\n`,
      'app/fan-projects/page.tsx': `export default function FanProjectsPage() {
        return <main><p>Poké Memory costs £1.99.</p></main>;
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/loop-year\/page\.tsx: app "Loop Year" contains unlisted price "£8\.99" \(allowed livePrices: £7\.99, £19\.99\)/);
      assert.match(res.stderr, /app\/roast-conductor\/page\.tsx: app "Roast Conductor" contains unlisted price "£5\.99" \(allowed livePrices: £4\.99, \$4\.99\)/);
      assert.match(res.stderr, /app\/fan-projects\/page\.tsx: app "Poké Memory" contains unlisted price "£1\.99" \(allowed livePrices: none\)/);
    },
  );
});

// --- Failing-first negative fixtures: hardcoded internal leaks & AI cliches --------------------

test('fails for every hardcoded internal decision and lore negation phrase', () => {
  for (const { expectedLabel, sample } of HARDCODED_INTERNAL_LEAKS) {
    withFixtureRepo(
      {
        'app/koinori/page.tsx': `export default function KoinoriPage() {
          return <main><p>${sample}</p></main>;
        }\n`,
      },
      (dir) => {
        const res = runGateCli(dir);
        assert.equal(res.status, 1, `expected failure for leaked phrase "${expectedLabel}"`);
        assert.match(res.stderr, new RegExp(`app/koinori/page\\.tsx: leaks internal decision or lore phrase "${expectedLabel}"`));
      },
    );
  }
});

test('fails for every hardcoded banned AI marketing cliche', () => {
  for (const phrase of HARDCODED_AI_CLICHES) {
    withFixtureRepo(
      {
        'app/page.tsx': `export default function Home() {
          return <main><p>Our apps are ${phrase} everyday life.</p></main>;
        }\n`,
      },
      (dir) => {
        const res = runGateCli(dir);
        assert.equal(res.status, 1, `expected failure for AI cliche "${phrase}"`);
        assert.match(res.stderr, new RegExp(`app/page\\.tsx: contains banned AI marketing cliche "${phrase}"`));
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

// --- Failing-first negative fixtures: QA-meta leakage, unitKind, privacy jargon & disclosures --

test('fails for every hardcoded QA-meta and shopping-guide leakage phrase in app/lib data files', () => {
  for (const { expectedLabel, sample } of HARDCODED_QA_META_LEAKS) {
    withFixtureRepo(
      {
        'app/lib/affiliate-resources.ts': `export const sample = { intro: ${JSON.stringify(sample)} };\n`,
      },
      (dir) => {
        const res = runGateCli(dir);
        assert.equal(res.status, 1, `expected failure for QA-meta leak "${expectedLabel}"`);
        assert.match(
          res.stderr,
          new RegExp(`app/lib/affiliate-resources\\.ts: leaks internal QA or shopping-guide meta phrase "${expectedLabel.replace('/', '\\/')}"`),
        );
      },
    );
  }
});

test('fails when unitKind leaks into customer-facing copy while allowing TypeScript property keys', () => {
  withFixtureRepo(
    {
      'app/lib/affiliate-resources.ts': `export type UnitKind = "single" | "set";
      export const item = { unitKind: "single" as UnitKind, summary: "Plain stainless pan." };\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 0, res.stderr);
    },
  );

  withFixtureRepo(
    {
      'app/lib/affiliate-resources.ts': `export const item = { summary: "Grouped strictly by unitKind for fair tiers." };\n`,
      'app/components/KitBrowser.tsx': `export function KitBrowser() { return <section><p>Sorted by unitKind below.</p></section>; }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/lib\/affiliate-resources\.ts: leaks internal code identifier "unitKind"/);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: leaks internal code identifier "unitKind"/);
    },
  );
});

test('fails when privacy engineering jargon appears on shopping pages but allows /privacy', () => {
  for (const { expectedLabel, sample } of HARDCODED_PRIVACY_JARGON) {
    withFixtureRepo(
      {
        'app/components/KitBrowser.tsx': `export function KitBrowser() { return <aside><p>${sample}</p></aside>; }\n`,
        'app/privacy/page.tsx': `export default function PrivacyPage() { return <main><p>${sample}</p></main>; }\n`,
      },
      (dir) => {
        const res = runGateCli(dir);
        assert.equal(res.status, 1, `expected failure for privacy jargon "${expectedLabel}" outside /privacy`);
        assert.match(
          res.stderr,
          new RegExp(`app/components/KitBrowser\\.tsx: contains privacy engineering jargon "${expectedLabel}" outside /privacy`),
        );
        assert.doesNotMatch(res.stderr, /app\/privacy\/page\.tsx/);
      },
    );
  }
});

test('fails when any affiliate disclosure has more than 1 sentence, exceeds 160 chars, or concatenates JSX fragments', () => {
  withFixtureRepo(
    {
      'app/components/KitBrowser.tsx': `export function KitBrowser() {
        return (
          <aside className="kit-disclosure" aria-label="Affiliate disclosure">
            <p>Some links below are affiliate links. If you buy through them, we earn a small commission.</p>
          </aside>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: affiliate disclosure must be strictly 1 sentence \(found 2\)/);
    },
  );

  withFixtureRepo(
    {
      'app/components/KitBrowser.tsx': `export function KitBrowser() {
        const disclosure =
          "Some links below are affiliate links across our UK and US kitchen and craft shopping guides, which means Frazzled Productions Ltd may earn a small commission from qualifying purchases at no extra cost to you.";
        return <aside className="kit-disclosure"><p>{disclosure}</p></aside>;
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: affiliate disclosure exceeds 160 characters/);
    },
  );

  withFixtureRepo(
    {
      'app/components/KitBrowser.tsx': `export function KitBrowser({ paid, associate }: { paid: boolean; associate: boolean }) {
        return (
          <aside className="kit-disclosure" aria-label="Affiliate disclosure">
            <p>
              {paid ? "Some links below are affiliate links." : "No commission earned."}
              {associate && " As an Amazon Associate we earn from qualifying purchases."}
              {" Prices change with stock."}
            </p>
          </aside>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: affiliate disclosure must be strictly 1 sentence \(found 3\)/);
    },
  );

  withFixtureRepo(
    {
      'app/components/KitBrowser.tsx': `export function KitBrowser() {
        return (
          <aside className="kit-disclosure" aria-label="Affiliate disclosure">
            <p>Some links below are affiliate links, which may earn us a small commission at no extra cost to you.</p>
          </aside>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 0, res.stderr);
    },
  );
});

test('fails when banned phrases or unitKind are split across inline JSX elements', () => {
  withFixtureRepo(
    {
      'app/components/KitBrowser.tsx': `export function KitBrowser() {
        return (
          <section>
            <p>Every link opens its verified <strong>UK</strong> product page.</p>
            <p>Every pick <em>goes straight</em> to <span>Amazon</span>.</p>
            <p>Grouped by <code>unitKind</code> for clarity.</p>
          </section>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: leaks internal QA or shopping-guide meta phrase "verified product page"/);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: leaks internal QA or shopping-guide meta phrase "goes straight to"/);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: leaks internal code identifier "unitKind"/);
    },
  );
});

test('fails when kit-disclosure appends sibling text or elements after a 1-sentence disclosure variable', () => {
  withFixtureRepo(
    {
      'app/components/KitBrowser.tsx': `function affiliateDisclosureText(paid: boolean) {
        if (!paid) return "We earn no commission from the links below.";
        return "Some links below are affiliate links, and as an Amazon Associate we earn from qualifying purchases at no extra cost to you.";
      }
      export function KitBrowser({ paid }: { paid: boolean }) {
        const disclosure = affiliateDisclosureText(paid);
        return (
          <aside className="kit-disclosure" aria-label="Affiliate disclosure">
            <p>{disclosure} Prices change.</p>
          </aside>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: affiliate disclosure must be strictly 1 sentence \(found 2\)/);
    },
  );

  withFixtureRepo(
    {
      'app/components/KitBrowser.tsx': `export function KitBrowser() {
        const disclosure =
          "Some links below are affiliate links, which may earn us a small commission at no extra cost to you";
        return (
          <aside className="kit-disclosure" aria-label="Affiliate disclosure">
            <p>{disclosure}, and prices vary across retailers every day depending on stock and seasonal promotions.</p>
          </aside>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: affiliate disclosure exceeds 160 characters/);
    },
  );

  withFixtureRepo(
    {
      'app/components/KitBrowser.tsx': `export function KitBrowser({ disclosure }: { disclosure: string }) {
        return (
          <aside className="kit-disclosure" aria-label="Affiliate disclosure">
            <p>{disclosure} Prices change.</p>
          </aside>
        );
      }\n`,
    },
    (dir) => {
      const res = runGateCli(dir);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /app\/components\/KitBrowser\.tsx: affiliate disclosure must be strictly 1 sentence \(found 2\)/);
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
