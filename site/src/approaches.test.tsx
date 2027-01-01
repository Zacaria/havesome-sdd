import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import generated from './generated/approaches.json';
import { ApproachPage, ComparePage, type Approach } from './ApproachPages';
import { App } from './App';
import {
  parseLine,
  expandBraces,
  skillNames,
  commandWrites,
  // @ts-expect-error build script is plain JavaScript
} from '../scripts/build-approaches.mjs';

it('extracts shell writes without interpreting inline code or heredoc bodies as redirects', () => {
  expect(commandWrites(`/bin/bash -lc "cat > public/app.js <<'EOF'\nif (a > b) {}\nEOF"`)).toEqual([
    'public/app.js',
  ]);
  expect(commandWrites(`node -e 'if (a > b) console.log("bad.txt")'`)).toEqual([]);
  expect(commandWrites("cat > src/app.js <<'EOF'\nif (x > 1) {}\nEOF")).toEqual(['src/app.js']);
  expect(
    commandWrites(
      "python3 - <<'PY'\nfrom pathlib import Path\nPath('public/a.css').write_text('x')\nPY",
    ),
  ).toEqual(['public/a.css']);
  expect(commandWrites('echo ok > .gitignore; tee -a package.json; mkdir -p src/dir')).toEqual([
    '.gitignore',
    'package.json',
  ]);
});

const approaches = generated as Approach[];
const get = (name: string) => approaches.find((a) => a.name === name) as Approach;
describe('real approach data', () => {
  it('repairs invalid scrubber escapes and expands shell braces', () => {
    expect(parseLine('{"path":"foo\\<token>"}')).toEqual({ path: 'foo<token>' });
    expect(parseLine('{bad')).toBeNull();
    expect(expandBraces('openspec{,-propose,-apply-change}')).toEqual([
      'openspec',
      'openspec-propose',
      'openspec-apply-change',
    ]);
    expect(
      skillNames('cat /app/.agents/skills/openspec{,-propose,-apply-change}/SKILL.md'),
    ).toEqual(['openspec', 'openspec-propose', 'openspec-apply-change']);
  });
  it('records skill calls in order', () => {
    expect(
      get('spec-kit').harnesses['claude-code'].reps.find((r) => r.rep === 1)?.skillsCalled,
    ).toEqual([
      'speckit-specify',
      'speckit-clarify',
      'speckit-plan',
      'speckit-tasks',
      'speckit-implement',
    ]);
    expect(get('openspec').harnesses.codex.reps.find((r) => r.rep === 1)?.skillsCalled).toContain(
      'openspec-propose',
    );
    for (const h of Object.values(get('plan').harnesses))
      for (const r of h.reps) expect(r.skillsCalled).toEqual([]);
  });
  it('preserves context endpoints and document writes', () => {
    for (const a of approaches)
      for (const h of Object.values(a.harnesses))
        for (const r of h.reps) {
          expect(r.curve.length).toBeGreaterThan(0);
          expect(r.curve[0]).toBe(r.startContext);
          expect(r.curve.length).toBeLessThanOrEqual(160);
        }
    expect(
      get('spec-kit').harnesses['claude-code'].files.some(
        (f) => f.doc && /^specs\/.*spec\.md$/.test(f.path),
      ),
    ).toBe(true);
  });
  it('renders the detail, comparison and home links', () => {
    const spec = get('spec-kit');
    const page = renderToString(<ApproachPage approach={spec} />);
    expect(page).toContain('Installed by setup');
    expect(page).toContain('PO ·');
    expect(page).toContain(spec.prompt);
    for (const name of spec.setupByHarness['claude-code']?.skills.map((s) => s.name) ??
      spec.harnesses['claude-code'].loadedSkills)
      expect(page).toContain(name);
    const compare = renderToString(<ComparePage approaches={approaches} />);
    const home = renderToString(<App />);
    for (const a of approaches) {
      expect(compare).toContain(`/approaches/${a.name}`);
      expect(home).toContain(`/approaches/${a.name}`);
    }
    expect(home).toContain('href="/approaches"');
  });
});

it('records end specs and contiguous workflow phases for each harness', () => {
  for (const a of approaches)
    for (const h of Object.values(a.harnesses)) {
      const data = h as typeof h & { specs: NonNullable<typeof h.specs> };
      expect(data.specs).not.toBeNull();
      if (a.name !== 'pstack') expect(data.specs.files.length).toBeGreaterThan(0); // pstack's runs wrote no spec file
      if (a.name === 'plan') {
        expect(data.specs.files.filter((f) => f.kind === 'repo')).toHaveLength(0);
        expect(data.specs.files.filter((f) => f.kind === 'plan').length).toBeGreaterThan(0);
      }
      let next = 0;
      for (const band of data.phases) {
        expect(['po', 'spec', 'code', 'tests']).toContain(band.phase);
        expect(band.start).toBe(next);
        next = band.end + 1;
      }
      expect(next).toBe(h.timeline.length);
    }
  expect(
    (
      get('openspec').harnesses['claude-code'].specs as NonNullable<
        (typeof approaches)[number]['harnesses'][string]['specs']
      >
    ).files.some((f) => /^openspec\/specs\/.*\/spec\.md$/.test(f.path)),
  ).toBe(true);
});

it('says a run with no spec file wrote none, with no link to an empty folder', () => {
  const page = renderToString(<ApproachPage approach={get('pstack')} />);
  expect(page).toContain('No spec files in the repository.');
  expect(page).not.toContain('Read all specs on GitHub');
  expect(renderToString(<ComparePage approaches={approaches} />)).toContain(
    'none in the repository',
  );
});

it('supports the OpenSpec comparison claims in every run', () => {
  const h = get('openspec').harnesses;
  for (const r of h.codex.reps) {
    expect(r.firstSkillCall).toEqual(
      expect.arrayContaining([
        'openspec',
        'openspec-propose',
        'openspec-apply-change',
        'openspec-archive-change',
      ]),
    );
    expect(r.po_questions).toBe(0);
  }
  for (const r of h['claude-code'].reps) {
    expect(r.po_questions).toBeGreaterThanOrEqual(18);
    expect(r.po_questions).toBeLessThanOrEqual(28);
    expect(r.firstPoStep).not.toBeNull();
    expect(r.firstSpecWriteStep).not.toBeNull();
    expect(r.firstPoStep).toBeLessThan(r.firstSpecWriteStep as number);
  }
});

it('renders end specs and the empty install message', () => {
  const page = renderToString(<ApproachPage approach={get('plan')} />);
  expect(page.replace(/<[^>]*>/g, '')).toContain('The specs at the end');
  expect(page).toContain('No spec files in the repository.');
  expect(renderToString(<ComparePage approaches={approaches} />)).toContain('nothing to install');
});

it('shows only the specs the agent wrote, each opening on GitHub', () => {
  const blob = 'https://github.com/Zacaria/havesome-sdd/blob/main/results/greenfield/';
  for (const a of approaches)
    for (const [agent, h] of Object.entries(a.harnesses)) {
      const installed = new Set(a.setupByHarness[agent]?.files.map((f) => f.path) ?? []);
      const specs = h.specs as NonNullable<typeof h.specs>;
      expect(specs.url).toBe(
        `https://github.com/Zacaria/havesome-sdd/tree/main/results/greenfield/${agent}__${a.name}/one-shot/rep-${h.representative}/specs`,
      );
      for (const f of specs.files) {
        expect(installed.has(f.path)).toBe(false);
        expect(f.path).toMatch(/\.md$/);
        expect(f.url).toBe(
          `${blob}${agent}__${a.name}/one-shot/rep-${h.representative}/specs/${f.path}`,
        );
        expect(f).not.toHaveProperty('excerpt');
      }
    }
  const page = renderToString(<ApproachPage approach={get('spec-kit')} />);
  const specs = page.slice(page.indexOf('specsEnd'), page.indexOf('runSpecs'));
  expect(specs).toContain(`href="${blob}claude-code__spec-kit/one-shot/rep-`);
  expect(specs).toContain('Read all specs on GitHub');
  expect(specs).not.toContain('<pre');
  expect(specs).not.toContain('.specify/');
  const plan = renderToString(<ApproachPage approach={get('plan')} />);
  expect(plan.slice(plan.indexOf('specsEnd'), plan.indexOf('runSpecs'))).toContain(
    `href="${blob}claude-code__plan/one-shot/rep-`,
  );
});

it('never ships the benchmark canary', () => {
  expect(JSON.stringify(generated)).not.toMatch(/canary|568e915f-c590-459a-bfef-0627d7a8f3c0/i);
});
