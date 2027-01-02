// Characterisation tests for the two repo checks in scripts/: the Node version drift check
// (`npm run check:node-version`) and the README structure check (`npm run check:structure`, part of
// `npm run lint`). Each test builds a small throwaway repo in a temp folder and runs the real script
// against it, so the repo's own files never decide the result. Spec:
// openspec/specs/site-tooling-checks/spec.md. Run with `npm test`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { checkWorkflowNodeVersion } from '../scripts/check-node-version-drift.mjs';
import { checkProperty } from './property.ts';

const scripts = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts');

type Files = Record<string, string>;

/** Writes `files` into a fresh temp folder and runs `script` against it. */
function run(script: string, files: Files) {
  const root = mkdtempSync(join(tmpdir(), 'website-check-'));
  try {
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), content);
    }
    const scriptPath =
      script === 'check-node-version-drift.mjs'
        ? join(scripts, script)
        : (() => {
            mkdirSync(join(root, 'scripts'), { recursive: true });
            copyFileSync(join(scripts, script), join(root, 'scripts', script));
            return join('scripts', script);
          })();
    const result = spawnSync(process.execPath, [scriptPath], { cwd: root, encoding: 'utf8' });
    return { status: result.status, out: result.stdout, err: result.stderr };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

// --- check-node-version-drift.mjs ---------------------------------------------------------------

function nodeRepo(overrides: Partial<{ nvmrc: string; engines: string | null; types: string | null; workflow: string; readme: string }> = {}): Files {
  const o = { nvmrc: '24\n', engines: '24.x', types: '^24', workflow: 'steps:\n  - uses: actions/setup-node@v4\n    with:\n      node-version-file: .nvmrc\n', readme: 'Needs Node.js 24.\n', ...overrides };
  const pkg: Record<string, unknown> = { name: 'x' };
  if (o.engines !== null) pkg.engines = { node: o.engines };
  if (o.types !== null) pkg.devDependencies = { '@types/node': o.types };
  return {
    '.nvmrc': o.nvmrc,
    'package.json': JSON.stringify(pkg),
    '.github/workflows/ci.yml': o.workflow,
    'README.md': o.readme,
  };
}

const drift = (files: Files) => run('check-node-version-drift.mjs', files);

test('drift: everything agreeing with .nvmrc passes and says so', () => {
  const r = drift(nodeRepo());
  assert.equal(r.status, 0);
  assert.equal(r.out.trim(), 'Node major 24 is stated consistently in .nvmrc, package.json, the workflows and README.md.');
});

test('drift: .nvmrc must be a bare major, and nothing else is checked when it is not', () => {
  for (const nvmrc of ['v24', '24.1', 'lts/*', '']) {
    const r = drift(nodeRepo({ nvmrc, engines: 'wrong' }));
    assert.equal(r.status, 1, nvmrc);
    assert.equal(r.err.trim(), `.nvmrc must hold a bare major version, found "${nvmrc.trim()}".`);
  }
});

test('drift: engines.node must be exactly "<major>.x"', () => {
  for (const engines of ['>=24', '24', '22.x', null]) {
    const r = drift(nodeRepo({ engines }));
    assert.equal(r.status, 1, String(engines));
    assert.match(r.err, /package\.json engines\.node is .*, expected "24\.x" to match \.nvmrc\./);
  }
});

test('drift: @types/node must be exactly "^<major>"', () => {
  for (const types of ['~24', '24', '^22', null]) {
    const r = drift(nodeRepo({ types }));
    assert.equal(r.status, 1, String(types));
    assert.match(r.err, /devDependencies\["@types\/node"\] is .*, expected "\^24" to match \.nvmrc\./);
  }
});

test('drift: any node-version: line in a .yml or .yaml workflow fails, with its line number', () => {
  const r = drift({
    ...nodeRepo({ workflow: 'a: 1\n      node-version: 24\n' }),
    '.github/workflows/other.yaml': '# node-version: in a comment still counts\n',
    '.github/workflows/notes.txt': 'node-version: 20\n',
  });
  assert.equal(r.status, 1);
  assert.match(r.err, /\.github\/workflows\/ci\.yml:2 hardcodes a node-version literal; use "node-version-file: \.nvmrc" instead\./);
  assert.match(r.err, /\.github\/workflows\/other\.yaml:1 hardcodes a node-version literal/);
  assert.doesNotMatch(r.err, /notes\.txt/);
});

test('drift: the README must say "Node.js <major>", and every such mention must match', () => {
  let r = drift(nodeRepo({ readme: 'Uses Node 24.\n' }));
  assert.equal(r.status, 1);
  assert.match(r.err, /README\.md does not state the required major \(expected prose reading "Node\.js <major>"\)\./);

  r = drift(nodeRepo({ readme: 'Node.js 24 here, Node.js 20 there.\n' }));
  assert.equal(r.status, 1);
  assert.match(r.err, /README\.md says Node\.js 20, expected 24 to match \.nvmrc\./);
});

test('drift: any node-version-file pointing away from .nvmrc fails, with its line number (#79)', () => {
  const r = drift(
    nodeRepo({
      workflow: [
        'steps:',
        '  - uses: actions/setup-node@v7',
        '    with:',
        '      node-version-file: package.json',
      ].join('\n'),
    }),
  );
  assert.equal(r.status, 1);
  assert.match(
    r.err,
    /\.github\/workflows\/ci\.yml:4 uses node-version-file "package\.json"; use "node-version-file: \.nvmrc" instead\./,
  );
});

test('drift: actions/setup-node without node-version-file fails, even with other inputs (#79)', () => {
  const r = drift({
    ...nodeRepo({
      workflow: [
        'steps:',
        '  - name: Set up Node',
        '    uses: actions/setup-node@v7',
        '    with:',
        '      cache: npm',
      ].join('\n'),
    }),
    '.github/workflows/bare.yaml': [
      'steps:',
      '  - uses: actions/setup-node@v7',
    ].join('\n'),
  });
  assert.equal(r.status, 1);
  assert.match(
    r.err,
    /\.github\/workflows\/ci\.yml:3 uses actions\/setup-node without "node-version-file: \.nvmrc"\./,
  );
  assert.match(
    r.err,
    /\.github\/workflows\/bare\.yaml:2 uses actions\/setup-node without "node-version-file: \.nvmrc"\./,
  );
});

test('drift: setup-node in a flow mapping without inputs fails (#79)', () => {
  const r = drift({
    ...nodeRepo({
      workflow: [
        'steps:',
        '  - { uses: actions/setup-node@v7 }',
      ].join('\n'),
    }),
    '.github/workflows/flow-seq.yaml': [
      'jobs:',
      '  ci:',
      '    steps: [{ name: Node, uses: actions/setup-node@v7, with: { cache: npm } }]',
    ].join('\n'),
  });
  assert.equal(r.status, 1);
  assert.match(
    r.err,
    /\.github\/workflows\/ci\.yml:2 uses actions\/setup-node without "node-version-file: \.nvmrc"\./,
  );
  assert.match(
    r.err,
    /\.github\/workflows\/flow-seq\.yaml:3 uses actions\/setup-node without "node-version-file: \.nvmrc"\./,
  );
});

test('drift: env-only node-version-file does not satisfy setup-node with inputs (#79)', () => {
  const r = drift(
    nodeRepo({
      workflow: [
        'steps:',
        '  - uses: actions/setup-node@v7',
        '    env:',
        '      node-version-file: .nvmrc',
      ].join('\n'),
    }),
  );
  assert.equal(r.status, 1);
  assert.match(
    r.err,
    /\.github\/workflows\/ci\.yml:2 uses actions\/setup-node without "node-version-file: \.nvmrc"\./,
  );
});

test('drift: plain scalar .nvmrc#old is not treated as a comment and fails (#79)', () => {
  const r = drift(
    nodeRepo({
      workflow: [
        'steps:',
        '  - uses: actions/setup-node@v7',
        '    with:',
        '      node-version-file: .nvmrc#old',
      ].join('\n'),
    }),
  );
  assert.equal(r.status, 1);
  assert.match(
    r.err,
    /\.github\/workflows\/ci\.yml:4 uses node-version-file "\.nvmrc#old"; use "node-version-file: \.nvmrc" instead\./,
  );
});

test('drift: valid inline with mappings and flow steps with .nvmrc pass (#79)', () => {
  const r = drift({
    ...nodeRepo({
      workflow: [
        'steps:',
        '  - uses: actions/setup-node@v7',
        '    with: { node-version-file: .nvmrc, cache: npm }',
        '  - { uses: actions/setup-node@v7, with: { node-version-file: ".nvmrc" } }',
      ].join('\n'),
    }),
    '.github/workflows/multiline-flow.yaml': [
      'jobs:',
      '  ci:',
      '    steps: [',
      '      {',
      '        uses: actions/setup-node@v7,',
      "        with: { node-version-file: '.nvmrc' }",
      '      }',
      '    ]',
    ].join('\n'),
  });
  assert.equal(r.status, 0, r.err);
});

test('drift: quoted "node-version" key in with fails (#79)', () => {
  const r = drift({
    ...nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - uses: actions/setup-node@v7',
        '        with:',
        '          "node-version": 20',
      ].join('\n'),
    }),
    '.github/workflows/single-quoted.yaml': [
      'jobs:',
      '  ci:',
      '    steps:',
      "      - { uses: actions/setup-node@v7, with: { 'node-version': 20 } }",
    ].join('\n'),
  });
  assert.equal(r.status, 1);
  assert.match(
    r.err,
    /\.github\/workflows\/ci\.yml:6 hardcodes a node-version literal; use "node-version-file: \.nvmrc" instead\./,
  );
  assert.match(
    r.err,
    /\.github\/workflows\/single-quoted\.yaml:4 hardcodes a node-version literal; use "node-version-file: \.nvmrc" instead\./,
  );
});

test('drift: multiline scalar continuation (.nvmrc + old) and uses after multiline name fail (#79)', () => {
  const r = drift({
    ...nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - uses: actions/setup-node@v7',
        '        with:',
        '          node-version-file: .nvmrc',
        '            old',
      ].join('\n'),
    }),
    '.github/workflows/multiline-name.yaml': [
      'jobs:',
      '  ci:',
      '    steps:',
      '      - name: Set up',
      '          Node.js',
      '        uses: actions/setup-node@v7',
    ].join('\n'),
  });
  assert.equal(r.status, 1);
  assert.match(
    r.err,
    /\.github\/workflows\/ci\.yml:6 uses node-version-file "\.nvmrc old"; use "node-version-file: \.nvmrc" instead\./,
  );
  assert.match(
    r.err,
    /\.github\/workflows\/multiline-name\.yaml:6 uses actions\/setup-node without "node-version-file: \.nvmrc"\./,
  );
});

test('drift: valid block chomped scalar (|-) containing .nvmrc passes (#79)', () => {
  const r = drift(
    nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - uses: actions/setup-node@v7',
        '        with:',
        '          node-version-file: |-',
        '            .nvmrc',
      ].join('\n'),
    }),
  );
  assert.equal(r.status, 0, r.err);
});

test('drift: env { uses: actions/setup-node@v4 } on a run step is not treated as an action (#79)', () => {
  const r = drift({
    ...nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - run: echo hi',
        '        env: { uses: actions/setup-node@v4 }',
      ].join('\n'),
    }),
    '.github/workflows/block-env.yaml': [
      'jobs:',
      '  ci:',
      '    steps:',
      '      - run: echo hi',
      '        env:',
      '          uses: actions/setup-node@v4',
    ].join('\n'),
  });
  assert.equal(r.status, 0, r.err);
});

test('drift: uppercase NODE-VERSION input alongside node-version-file fails (#79)', () => {
  const r = drift(
    nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - uses: actions/setup-node@v7',
        '        with: { node-version-file: .nvmrc, NODE-VERSION: 20 }',
      ].join('\n'),
    }),
  );
  assert.equal(r.status, 1);
  assert.match(
    r.err,
    /\.github\/workflows\/ci\.yml:5 hardcodes a node-version literal; use "node-version-file: \.nvmrc" instead\./,
  );
});

test('drift: mixed-case Actions/Setup-Node@v4 without inputs fails (#79)', () => {
  const r = drift(
    nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - uses: Actions/Setup-Node@v4',
      ].join('\n'),
    }),
  );
  assert.equal(r.status, 1);
  assert.match(
    r.err,
    /\.github\/workflows\/ci\.yml:4 uses actions\/setup-node without "node-version-file: \.nvmrc"\./,
  );
});

test('drift: uppercase NODE-VERSION-FILE with exact .nvmrc passes, while .NVMRC fails (#79)', () => {
  const ok = drift(
    nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - uses: actions/setup-node@v7',
        '        with:',
        '          NODE-VERSION-FILE: .nvmrc',
      ].join('\n'),
    }),
  );
  assert.equal(ok.status, 0, ok.err);

  const wrongCasePath = drift(
    nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - uses: actions/setup-node@v7',
        '        with:',
        '          NODE-VERSION-FILE: .NVMRC',
      ].join('\n'),
    }),
  );
  assert.equal(wrongCasePath.status, 1);
  assert.match(
    wrongCasePath.err,
    /\.github\/workflows\/ci\.yml:6 uses node-version-file "\.NVMRC"; use "node-version-file: \.nvmrc" instead\./,
  );
});

test('drift: YAML aliases used as mapping keys are resolved before checks (#79)', () => {
  const aliasedLiteral = drift(
    nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - name: &key node-version',
        '        uses: actions/setup-node@v7',
        '        with: { node-version-file: .nvmrc, *key : 20 }',
      ].join('\n'),
    }),
  );
  assert.equal(aliasedLiteral.status, 1);
  assert.match(
    aliasedLiteral.err,
    /\.github\/workflows\/ci\.yml:6 hardcodes a node-version literal; use "node-version-file: \.nvmrc" instead\./,
  );

  const aliasedUses = drift(
    nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - name: &usesKey uses',
        '        *usesKey : actions/setup-node@v7',
      ].join('\n'),
    }),
  );
  assert.equal(aliasedUses.status, 1);
  assert.match(
    aliasedUses.err,
    /\.github\/workflows\/ci\.yml:5 uses actions\/setup-node without "node-version-file: \.nvmrc"\./,
  );

  const aliasedFileKey = drift(
    nodeRepo({
      workflow: [
        'jobs:',
        '  ci:',
        '    steps:',
        '      - name: &fileKey node-version-file',
        '        uses: actions/setup-node@v7',
        '        with: { *fileKey : .nvmrc }',
      ].join('\n'),
    }),
  );
  assert.equal(aliasedFileKey.status, 0, aliasedFileKey.err);
});

test('drift: valid setup-node variations (quotes, comments, with-before-uses, commented-out steps) pass (#79)', () => {
  const r = drift({
    ...nodeRepo({
      workflow: [
        'steps:',
        '  - name: Quoted single',
        '    uses: actions/setup-node@v7',
        '    with:',
        "      node-version-file: '.nvmrc' # pinned",
        '  - name: With before uses',
        '    with:',
        '      node-version-file: ".nvmrc"',
        '    uses: actions/setup-node@v7',
        '  # - uses: actions/setup-node@v7',
      ].join('\n'),
    }),
  });
  assert.equal(r.status, 0, r.err);
});

test('drift property: checkWorkflowNodeVersion agrees with the yaml package oracle across block, flow, env and comment forms (#79)', () => {
  type StepObject = { uses?: unknown; with?: Record<string, unknown>; env?: Record<string, unknown> };
  const oracleErrors = (yamlText: string): number => {
    const parsed = parseYaml(yamlText) as { jobs?: { ci?: { steps?: StepObject[] } } } | null;
    const steps = parsed?.jobs?.ci?.steps ?? [];
    let expected = 0;
    for (const step of steps) {
      const usesSetupNode =
        typeof step?.uses === 'string' && /^actions\/setup-node(?:@|\s|$)/.test(step.uses.trim());
      const withObj = step?.with && typeof step.with === 'object' ? step.with : null;
      const hasLiteral = Boolean(withObj && 'node-version' in withObj);
      if (hasLiteral) expected += 1;
      const hasFileKey = Boolean(withObj && 'node-version-file' in withObj);
      const fileVal = hasFileKey ? String(withObj!['node-version-file'] ?? '') : null;
      if (hasFileKey && fileVal !== '.nvmrc') expected += 1;
      if (usesSetupNode && !hasLiteral && (!hasFileKey || fileVal === null)) expected += 1;
    }
    return expected;
  };

  checkProperty(
    { iterations: 250, seed: 79015 },
    (rng) => ({
      mode: rng.pick([
        'valid-block',
        'valid-inline-with',
        'valid-flow-step',
        'flow-no-inputs',
        'env-only',
        'hash-suffix',
        'literal',
        'wrong-file',
        'missing-file',
      ] as const),
      indentSpaces: rng.pick([4, 6]),
      quote: rng.pick(['', "'", '"']),
      withFirst: rng.bool(),
      hasTrailingComment: rng.bool(),
      hasDocStart: rng.bool(),
      major: rng.int(18, 26),
      badFile: rng.pick(['package.json', '.node-version', '.tool-versions', '.nvmrc#old']),
      setupRef: rng.pick(['v4', 'v7', '0123456789abcdef0123456789abcdef01234567']),
    }),
    ({ mode, indentSpaces, quote, withFirst, hasTrailingComment, hasDocStart, major, badFile, setupRef }) => {
      const pad = ' '.repeat(indentSpaces);
      const comment = hasTrailingComment ? ' # pinned' : '';
      const usesScalar = `${quote}actions/setup-node@${setupRef}${quote}`;
      const usesLine = `${pad}  uses: ${usesScalar}`;
      let stepLines: string[];

      if (mode === 'valid-inline-with') {
        const inlineWith = `${pad}  with: { node-version-file: ${quote}.nvmrc${quote}, cache: npm }${comment}`;
        stepLines = [`${pad}- name: Node`, ...(withFirst ? [inlineWith, usesLine] : [usesLine, inlineWith])];
      } else if (mode === 'valid-flow-step') {
        stepLines = [
          `${pad}- { uses: ${usesScalar}, with: { node-version-file: ${quote}.nvmrc${quote} } }${comment}`,
        ];
      } else if (mode === 'flow-no-inputs') {
        stepLines = [`${pad}- { uses: ${usesScalar} }${comment}`];
      } else if (mode === 'env-only') {
        const envBlock = [`${pad}  env:`, `${pad}    node-version-file: ${quote}.nvmrc${quote}${comment}`];
        stepLines = [`${pad}- name: Node`, ...(withFirst ? [...envBlock, usesLine] : [usesLine, ...envBlock])];
      } else {
        let withBlock: string[];
        if (mode === 'valid-block') {
          withBlock = [`${pad}  with:`, `${pad}    node-version-file: ${quote}.nvmrc${quote}${comment}`];
        } else if (mode === 'hash-suffix') {
          withBlock = [`${pad}  with:`, `${pad}    node-version-file: .nvmrc#old`];
        } else if (mode === 'literal') {
          withBlock = [`${pad}  with:`, `${pad}    node-version: ${quote}${major}${quote}`];
        } else if (mode === 'wrong-file') {
          withBlock = [`${pad}  with:`, `${pad}    node-version-file: ${quote}${badFile}${quote}${comment}`];
        } else {
          withBlock = [`${pad}  with:`, `${pad}    cache: npm`];
        }
        stepLines = [`${pad}- name: Node`, ...(withFirst ? [...withBlock, usesLine] : [usesLine, ...withBlock])];
      }

      const yaml = [
        ...(hasDocStart ? ['---'] : []),
        'jobs:',
        '  ci:',
        '    steps:',
        ...stepLines,
        `${pad}- run: |`,
        `${pad}    echo "uses: actions/setup-node@v7"`,
        `${pad}    echo "node-version-file: package.json"`,
      ].join('\n');

      const expectedCount = oracleErrors(yaml);
      const errs = checkWorkflowNodeVersion('.github/workflows/gen.yml', yaml);
      assert.equal(
        errs.length,
        expectedCount,
        `oracle expected ${expectedCount} error(s) for mode=${mode}, got ${errs.length}:\n${yaml}\nerrs: ${errs.join('; ')}`,
      );
    },
  );
});

test('drift: every problem is listed at once, under one heading and one closing line', () => {
  const r = drift(nodeRepo({ engines: '22.x', types: '^22', readme: 'Node.js 22\n' }));
  assert.equal(r.status, 1);
  const lines = r.err.trim().split('\n');
  assert.equal(lines[0], 'Node version drift detected:');
  assert.equal(lines.length, 5);
  assert.equal(lines[4], '.nvmrc is the home of record, so change the files listed above to agree with it.');
});

// --- check-readme-structure.mjs -----------------------------------------------------------------

function readmeWith(tree: string) {
  return `# Site\n\n## Project structure\n\n\`\`\`\n${tree}\n\`\`\`\n\n## Next\n`;
}

const structure = (files: Files) => run('check-readme-structure.mjs', files);

test('structure: a tree matching app/ passes', () => {
  const r = structure({
    'README.md': readmeWith('app/\n  page.tsx   the home page\n  components/\n    Button.tsx\nREADME.md'),
    'app/page.tsx': '',
    'app/components/Button.tsx': '',
  });
  assert.equal(r.status, 0, r.err);
  assert.equal(r.out.trim(), 'README "Project structure" block matches app/.');
});

test('structure: a named path that is missing fails', () => {
  const r = structure({
    'README.md': readmeWith('app/\n  page.tsx\n  gone.tsx\npublic/'),
    'app/page.tsx': '',
  });
  assert.equal(r.status, 1);
  assert.match(r.err, /- app\/gone\.tsx is in the README tree but does not exist/);
  assert.match(r.err, /- public\/ is in the README tree but does not exist/);
});

test('structure: a file under app/ the tree leaves out fails, and only app/ is walked', () => {
  const r = structure({
    'README.md': readmeWith('app/\n  page.tsx'),
    'app/page.tsx': '',
    'app/new/thing.tsx': '',
    'lib/unlisted.ts': '',
  });
  assert.equal(r.status, 1);
  assert.match(r.err, /- app\/new exists but is missing from the README tree/);
  assert.match(r.err, /- app\/new\/thing\.tsx exists but is missing from the README tree/);
  assert.doesNotMatch(r.err, /lib\/unlisted/);
});

test('structure: .DS_Store files under app/ are ignored (#79)', () => {
  const r = structure({
    'README.md': readmeWith('app/\n  page.tsx\n  components/\n    Button.tsx'),
    'app/page.tsx': '',
    'app/.DS_Store': 'junk',
    'app/components/Button.tsx': '',
    'app/components/.DS_Store': 'junk',
  });
  assert.equal(r.status, 0, r.err);
  assert.equal(r.out.trim(), 'README "Project structure" block matches app/.');
});

test('structure: a trailing slash must match whether the path is a folder', () => {
  const r = structure({
    'README.md': readmeWith('app/\n  page.tsx/\n  components'),
    'app/page.tsx': '',
    'app/components/A.tsx': '',
  });
  assert.equal(r.status, 1);
  assert.match(r.err, /app\/page\.tsx has a trailing slash in the README tree but is a file/);
  assert.match(r.err, /app\/components is a directory, so it needs a trailing slash in the README tree/);
});

test('structure: an odd indent or a missing section throws rather than passing', () => {
  let r = structure({ 'README.md': readmeWith('app/\n   page.tsx'), 'app/page.tsx': '' });
  assert.equal(r.status, 1);
  assert.match(r.err, /Tree line is not indented by a multiple of two spaces/);

  r = structure({ 'README.md': '# Site\n\n## Structure\n', 'app/page.tsx': '' });
  assert.equal(r.status, 1);
  assert.match(r.err, /Could not find a fenced block under "## Project structure" in README\.md/);
});

// --- Where the drift check runs (issues #12, #78) -------------------------------------------------

test('ci: the ci job runs the drift check right after npm ci and before lint, on the Node major from .nvmrc', async () => {
  const { readFileSync } = await import('node:fs');
  const workflow = readFileSync(join(scripts, '..', '.github', 'workflows', 'ci.yml'), 'utf8');
  const job = workflow.slice(workflow.indexOf('\n  ci:'), workflow.indexOf('\n  test:'));
  assert.match(job, /node-version-file: \.nvmrc/);
  const install = job.indexOf('run: npm ci');
  const check = job.indexOf('run: npm run check:node-version');
  const lint = job.indexOf('run: npm run lint');
  assert.ok(install > 0, 'the ci job runs npm ci');
  assert.ok(check > install, 'the drift check runs after npm ci so it can use the yaml package');
  assert.ok(lint > check, 'the drift check runs before npm run lint');
});

// --- Dead code and duplication gates ---------------------------------------------------------------

test('code health: Knip and jscpd gate every PR, with the debt on main ratcheted', async () => {
  const { readFileSync } = await import('node:fs');
  const root = join(scripts, '..');
  const workflow = readFileSync(join(root, '.github', 'workflows', 'code-health.yml'), 'utf8');
  assert.match(workflow, /^on:\n  pull_request:\n  push:\n    branches: \[main\]/m);
  assert.match(workflow, /uses: Frazzled-Productions\/\.github\/\.github\/workflows\/knip\.yml@[0-9a-f]{40}\n/);
  assert.match(workflow, /uses: Frazzled-Productions\/\.github\/\.github\/workflows\/code-duplication\.yml@[0-9a-f]{40}\n/);
  assert.match(workflow, /baseline-count: 46\n/);
  assert.doesNotMatch(workflow, /warn-only|max-issues/, 'neither gate may be softened to a warning or a count');
  const suppressions = JSON.parse(readFileSync(join(root, '.knip-suppressions.json'), 'utf8'));
  const symbols = Object.values(suppressions.suppressions as Record<string, Record<string, object>>)
    .flatMap((byType) => Object.values(byType).flatMap((names) => Object.keys(names)));
  assert.equal(symbols.length, 11, 'the suppressions only shrink: prune them when debt is removed');
});

test('code health: knip.json names each entry point, so an orphan script is still reported', async () => {
  const { existsSync, readdirSync, readFileSync } = await import('node:fs');
  const root = join(scripts, '..');
  const { entry } = JSON.parse(readFileSync(join(root, 'knip.json'), 'utf8')) as { entry: string[] };
  for (const path of entry) {
    assert.doesNotMatch(path, /[*?{}[\]!]/, `${path}: a glob would make any matching file an entry point`);
    assert.ok(existsSync(join(root, path)), `${path} does not exist`);
  }
  // Knip finds scripts run from package.json itself; every other script must be named in knip.json.
  const pkgScripts = Object.values(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts).join('\n');
  for (const file of readdirSync(scripts)) {
    const path = `scripts/${file}`;
    assert.ok(entry.includes(path) || pkgScripts.includes(path),
      `${path} is neither run from package.json nor a knip.json entry: delete it or name it`);
  }
});

// --- check-required-routes.mjs (#30) --------------------------------------------------------------

function routesRepo(routes: unknown, pages: string[]): Files {
  const files: Files = { 'required-routes.json': JSON.stringify({ routes }) };
  for (const page of pages) files[page] = 'export default function Page() { return null; }\n';
  return files;
}

test('routes: every listed page present passes', () => {
  const r = run('check-required-routes.mjs', routesRepo(['/loop-year/privacy', '/loop-year/support'],
    ['app/loop-year/privacy/page.tsx', 'app/loop-year/support/page.tsx']));
  assert.equal(r.status, 0, r.err);
  assert.match(r.out, /All 2 App Store pages exist\./);
});

test('routes: a renamed page fails and names it', () => {
  const r = run('check-required-routes.mjs', routesRepo(['/loop-year/privacy', '/loop-year/support'],
    ['app/loop-year/privacy-policy/page.tsx', 'app/loop-year/support/page.tsx']));
  assert.equal(r.status, 1);
  assert.match(r.err, /\/loop-year\/privacy has no page/);
  assert.doesNotMatch(r.err, /\/loop-year\/support has no page/);
});

test('routes: an empty or malformed list fails', () => {
  assert.equal(run('check-required-routes.mjs', routesRepo([], [])).status, 1);
  const r = run('check-required-routes.mjs', routesRepo(['loop-year/privacy'], ['app/loop-year/privacy/page.tsx']));
  assert.equal(r.status, 1);
  assert.match(r.err, /is not a route/);
});

test('routes: the real list names every App Store page and they all exist', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const root = join(scripts, '..');
  const { routes } = JSON.parse(readFileSync(join(root, 'required-routes.json'), 'utf8'));
  assert.deepEqual(routes, ['/roast-conductor/privacy', '/roast-conductor/support', '/loop-year/privacy', '/loop-year/support', '/loop-year/terms']);
  for (const route of routes) assert.ok(existsSync(join(root, 'app', route, 'page.tsx')), route);
});

// --- Post-deploy live smoke gate ------------------------------------------------------------------

test('deploy: production deploys run the pinned shared web-deploy-smoke workflow over live routes', async () => {
  const { readFileSync } = await import('node:fs');
  const { parse } = await import('yaml');
  const { SITEMAP_PATHS } = await import('../app/sitemap.ts');
  const { SECURITY_HEADERS } = await import('../next.config.ts');

  const root = join(scripts, '..');
  const deploy = parse(readFileSync(join(root, '.github', 'workflows', 'deploy.yml'), 'utf8')) as {
    jobs: {
      production: { outputs?: Record<string, string> };
      smoke?: {
        needs?: string | string[];
        if?: string;
        permissions?: Record<string, string>;
        uses?: string;
        with?: { 'base-url'?: string; paths?: string };
      };
    };
  };

  assert.equal(deploy.jobs.production.outputs?.deployed, '${{ steps.ready.outputs.ok }}');

  const smoke = deploy.jobs.smoke;
  assert.ok(smoke, 'deploy.yml must define a smoke job');
  assert.equal(smoke.needs, 'production');
  assert.match(smoke.if ?? '', /github\.event_name == 'push'/);
  assert.match(smoke.if ?? '', /needs\.production\.outputs\.deployed == 'true'/);
  assert.deepEqual(smoke.permissions, {});
  assert.equal(
    smoke.uses,
    'Frazzled-Productions/.github/.github/workflows/web-deploy-smoke.yml@0ac494b03847f8b14ebb7c3e383815e0b44c4216',
  );
  assert.equal(smoke.with?.['base-url'], 'https://frazzledproductions.com');

  const smokePaths = (smoke.with?.paths ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  assert.deepEqual([...smokePaths].sort(), [...SITEMAP_PATHS].sort());

  const { routes: requiredRoutes } = JSON.parse(
    readFileSync(join(root, 'required-routes.json'), 'utf8'),
  ) as { routes: string[] };
  for (const route of ['/', '/privacy', ...requiredRoutes]) {
    assert.ok(smokePaths.includes(route), `smoke paths missing ${route}`);
  }

  const configuredHeaders = new Set<string>(SECURITY_HEADERS.map((h) => h.key));
  for (const required of [
    'Content-Security-Policy',
    'Strict-Transport-Security',
    'X-Frame-Options',
    'X-Content-Type-Options',
    'Referrer-Policy',
    'Permissions-Policy',
  ]) {
    assert.ok(configuredHeaders.has(required), `SECURITY_HEADERS missing ${required}`);
  }
});
