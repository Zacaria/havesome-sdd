// Builds src/generated/data.json from content/copy.md and the run files in RESULTS_DIR (default: repo-root results/).
// Visual shots referenced by runs are copied to public/results/. Both outputs are gitignored.
import { readFile, readdir, mkdir, rm, copyFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import { buildApproaches } from './build-approaches.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const defaultResultsDir = path.resolve(root, '../results');
export const defaultKpiDir = path.resolve(root, '../kpis');

const CASES = ['greenfield', 'brownfield', 'security', 'project-life', 'pokemon-battle'];
// Publish one-shot and final chain features; season-1 interrupted runs are skipped.
const PROTOCOLS = ['one-shot', 'chain'];

/** Parses copy.md: `##` screens, `###` sub-blocks, `**Field:** value` lines and lists under a field. */
export function parseCopy(markdown) {
  const out = {};
  let section, target, list;
  for (const raw of markdown.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith('>')) continue;
    let m = line.match(/^## (.+)$/);
    if (m) {
      if (m[1] === 'Notes for the site card') break;
      section = out[m[1]] = { children: {} };
      target = section;
      list = undefined;
      continue;
    }
    m = line.match(/^### (.+)$/);
    if (m && section) {
      target = section.children[m[1]] = {};
      list = undefined;
      continue;
    }
    m = line.match(/^\*\*(.+?):\*\*\s*(.*)$/);
    if (m && target) {
      const key = m[1].replace(/\s*\(.+\)$/, '');
      target[key] = m[2] || [];
      list = key;
      continue;
    }
    m = line.match(/^(?:\d+\.\s+|-\s+)(.+)$/);
    if (m && target && list && Array.isArray(target[list])) target[list].push(m[1]);
  }
  return out;
}

const REQUIRED = {
  'Approach pages': [
    'Label',
    'Compare title',
    'Compare line',
    'Workflow title',
    'Workflow line',
    'Files title',
    'Files line',
    'Skills title',
    'Skills line',
    'Context title',
    'Context line',
  ],
  Hero: [
    'Eyebrow',
    'Title',
    'Line 1',
    'Line 2',
    'Primary action',
    'Secondary action',
    'Conditions line',
    'Byline',
  ],
  Method: ['Label', 'Title', 'Line', 'Schema captions', 'Method line'],
  Protocols: ['Label', 'Title', 'Line', 'Schema captions'],
  Cases: [
    'Label',
    'Title',
    'Group interactive',
    'Group autonomous',
    'Badge interactive',
    'Badge autonomous',
    'Details label',
    'Case link',
    'Contrast',
    'Status line',
  ],
  Measures: ['Label', 'Title', 'Line'],
  'Reproduce it': ['Label', 'Title', 'Line', 'Steps', 'Note', 'Action'],
  'Share your results': ['Label', 'Title', 'Line', 'Requirements', 'Action'],
  Footer: ['Line', 'Links'],
  'Page metadata': ['Title tag', 'Meta description', 'Share card title', 'Share card line'],
  KPIs: [
    'Label',
    'Title',
    'Line',
    'Cost title',
    'Cost line',
    'Operating title',
    'Operating line',
    'Protocol title',
    'Protocol line',
    'Raw title',
    'Raw line',
    'Commands',
  ],
  Tabs: ['Methodology', 'Findings', 'Results tab', 'Visual tab', 'Raw tab'],
};
const CASE_NAMES = ['Greenfield', 'Brownfield', 'Security', 'Run control'];
const MEASURE_NAMES = [
  'Functional quality',
  'Visual fidelity',
  'Code quality',
  'Cost',
  'Resumption',
  'Questions',
];

export function validateCopy(copy) {
  const need = (ok, what) => {
    if (!ok) throw Error(`Missing copy: ${what}`);
  };
  for (const [section, fields] of Object.entries(REQUIRED))
    for (const field of fields) need(copy[section]?.[field]?.length, `${section}.${field}`);
  for (const name of CASE_NAMES)
    for (const field of ['Tag', 'Title', 'Need', 'Asked', 'Expected', 'Given to the agent'])
      need(copy.Cases.children[name]?.[field], `Cases.${name}.${field}`);
  need(copy.Cases.children.Security.Pinned, 'Cases.Security.Pinned');
  const protocol = copy.Protocols.children?.['No Product Owner'];
  need(protocol?.Title?.length, 'Protocols.No Product Owner.Title');
  need(Array.isArray(protocol?.Items) && protocol.Items.length, 'Protocols.No Product Owner.Items');
  need(protocol?.['Protocol link']?.length, 'Protocols.No Product Owner.Protocol link');
  const compare = copy.Method.children?.['What we compare'];
  for (const field of ['Title', 'Line', 'Link label'])
    need(compare?.[field]?.length, `Method.What we compare.${field}`);
  need(
    Array.isArray(compare?.Pointers) && compare.Pointers.length,
    'Method.What we compare.Pointers',
  );
  for (const name of ['meme-train', 'hermes-pilotage', 'pathfinding'])
    for (const field of [
      'Tag',
      'Title',
      'Project',
      'Repository',
      'Case',
      'Pinned',
      'Asked',
      'Hidden tests',
      'Why it is realistic',
    ])
      need(copy.Cases.children?.[name]?.[field]?.length, `Cases.${name}.${field}`);
  for (const name of MEASURE_NAMES)
    for (const field of ['Title', 'Line'])
      need(copy.Measures.children[name]?.[field], `Measures.${name}.${field}`);
}

const DELTA_FIELDS = [
  ['tokens', (arm) => arm.cost_per_quality?.tokens],
  ['passed', (arm) => arm.cost_per_quality?.passed],
  ['tokens_per_passed', (arm) => arm.cost_per_quality?.tokens_per_passed],
  ['regressions', (arm) => arm.operating?.regressions],
  ['ignored_true', (arm) => arm.operating?.ignored_true],
  ['ignored_null', (arm) => arm.operating?.ignored_null],
  ['po_questions', (arm) => arm.operating?.po_questions],
  ['cost_drift_slope', (arm) => arm.operating?.cost_drift_slope],
  ['cost_drift_late_minus_early', (arm) => arm.operating?.cost_drift_late_minus_early],
];

/** Published KPI report, frozen project-life baseline, and the delta between them. */
export async function readKpis(kpiDir = defaultKpiDir) {
  const report = JSON.parse(await readFile(path.join(kpiDir, 'report.json'), 'utf8'));
  const baseline = JSON.parse(
    await readFile(path.join(kpiDir, 'project-life-baseline.json'), 'utf8'),
  );
  if (report.schema_version !== 1 || baseline.schema_version !== 1)
    throw Error('unsupported KPI schema');
  if (
    !Array.isArray(report.headline) ||
    !Array.isArray(report.chains) ||
    !Array.isArray(baseline.arms)
  )
    throw Error('KPI files are missing arms');
  const chains = report.chains.filter((chain) => chain.case === 'project-life');
  const arms = baseline.arms.map((frozen) => {
    const current = chains.find((chain) => chain.source === frozen.source);
    if (!current)
      return { arm: frozen.arm, source: frozen.source, matched: false, changes: ['missing'] };
    const changes = DELTA_FIELDS.filter(([, read]) => read(frozen) !== read(current)).map(
      ([name]) => name,
    );
    return { arm: frozen.arm, source: frozen.source, matched: changes.length === 0, changes };
  });
  return {
    frozenOn: baseline.frozen_on,
    rule: baseline.rule,
    allowedParameters: baseline.allowed_parameters,
    headline: report.headline,
    indicative: report.indicative,
    unsupported: report.unsupported,
    oneShot: (report.one_shot ?? []).map((arm) => ({
      case: arm.case,
      arm: arm.arm,
      runs: arm.runs_with_passed,
      tokensPerPassed: arm.tokens_per_passed_mean,
    })),
    features: chains.map((chain) => ({
      arm: chain.arm,
      rep: chain.rep,
      features: chain.features.map((feature) => ({
        feature: feature.feature,
        tokens: feature.tokens,
        passed: feature.passed,
        tokensPerPassed: feature.tokens_per_passed,
        regressions: feature.regressions,
        ignored: feature.ignored,
        poQuestions: feature.po_questions,
      })),
    })),
    delta: { matched: arms.every((arm) => arm.matched), arms },
  };
}

async function walk(dir, resultsRoot = dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
  const nested = await Promise.all(
    entries.map((e) => {
      const full = path.join(dir, e.name);
      // Archived spec files (rep-N/specs/) are documents, not run results.
      if (e.isDirectory())
        return e.name === 'specs' ||
          (e.name === 'setup' && path.resolve(dir) === path.resolve(resultsRoot))
          ? []
          : walk(full, resultsRoot);
      return e.isFile() &&
        e.name.endsWith('.json') &&
        !e.name.startsWith('trajectory') &&
        e.name !== 'specs.json'
        ? [full]
        : [];
    }),
  );
  return nested.flat();
}

/** Counts the greenfield hidden tests by tag: `@need` passes from the need alone, `@po` needs a rule only the Product Owner knows. */
export async function countHiddenTests(dir = path.resolve(root, '../cases/greenfield/tests/e2e')) {
  const counts = { need: 0, po: 0, total: 0 };
  for (const name of (await readdir(dir)).filter((n) => n.endsWith('.spec.mjs'))) {
    const source = await readFile(path.join(dir, name), 'utf8');
    for (const [, , title] of source.matchAll(/^test\((['"`])(.*?)\1/gm)) {
      counts.total++;
      if (/@po\b/.test(title)) counts.po++;
      else if (/@need\b/.test(title)) counts.need++;
    }
  }
  return counts;
}

/**
 * The exact need each case gives the agent: `cases/<case>/instruction.md` without its canary comment, as HTML blocks.
 * Each line of a paragraph becomes its own paragraph, so the greenfield need reads as its four sentences.
 * A block starting with « Environment » (heading or paragraph) is marked `env` until the next other heading.
 */
export async function readNeeds(dir = path.resolve(root, '../cases')) {
  const md = new Marked();
  const needs = {};
  for (const name of CASES) {
    const markdown = (await readFile(path.join(dir, name, 'instruction.md'), 'utf8')).trim();
    const blocks = [];
    let env = false;
    const tokens = md.lexer(markdown).flatMap((t) =>
      t.type === 'paragraph' && t.raw.trim().includes('\n')
        ? t.raw
            .trim()
            .split('\n')
            .flatMap((line) => md.lexer(line))
        : [t],
    );
    for (const token of tokens) {
      if (token.type === 'space' || (token.type === 'html' && token.raw.startsWith('<!--')))
        continue;
      if (token.type === 'heading') env = /^environment\b/i.test(token.text);
      else if (token.type === 'paragraph' && /^environment:/i.test(token.text)) env = true;
      const last = blocks.at(-1);
      if (last?.env === env) last.tokens.push(token);
      else blocks.push({ env, tokens: [token] });
    }
    needs[name] = blocks.map((b) => ({ env: b.env, html: md.parser(b.tokens).trim() }));
  }
  return needs;
}

export function isFinalChainStep(run) {
  return Number.isInteger(run.feature) && run.feature > 0 && run.feature === run.features_total;
}

export function checkIdentity(run) {
  const text = (v) => typeof v === 'string' && v.trim().length > 0;
  if (
    !CASES.includes(run.case) ||
    !PROTOCOLS.includes(run.protocol) ||
    !Number.isInteger(run.rep) ||
    run.rep < 1 ||
    !text(run.harness) ||
    !text(run.approach)
  )
    throw Error('invalid run identity (case, harness, approach, protocol, rep)');
}

export async function buildData({
  resultsDir = process.env.RESULTS_DIR
    ? path.resolve(root, process.env.RESULTS_DIR)
    : defaultResultsDir,
  kpiDir = defaultKpiDir,
} = {}) {
  const copy = parseCopy(await readFile(path.join(root, 'content/copy.md'), 'utf8'));
  validateCopy(copy);
  const repoPublic = process.env.REPO_PUBLIC === 'true';

  const dest = path.join(root, 'public/results');
  await rm(dest, { recursive: true, force: true });
  const runs = [];
  const files = await walk(resultsDir);
  for (const file of files) {
    try {
      const run = JSON.parse(await readFile(file, 'utf8'));
      if (run.protocol === 'interrupted') continue;
      if (run.protocol === 'chain') {
        if (!/^feature-\d+\.json$/.test(path.basename(file))) continue;
        const siblings = files.filter(
          (f) =>
            path.dirname(f) === path.dirname(file) && /^feature-\d+\.json$/.test(path.basename(f)),
        );
        const latest = siblings.sort(
          (a, b) =>
            Number(path.basename(b).match(/\d+/)[0]) - Number(path.basename(a).match(/\d+/)[0]),
        )[0];
        if (file !== latest || (!isFinalChainStep(run) && !run.error)) continue;
        const steps = await Promise.all(
          siblings.map(async (f) => JSON.parse(await readFile(f, 'utf8'))),
        );
        steps.sort((a, b) => a.feature - b.feature);
        const fields = [
          'input_tokens',
          'output_tokens',
          'cached_tokens',
          'duration_s',
          'tool_calls',
        ];
        run.cost = Object.fromEntries(
          fields.map((key) => [
            key,
            steps.reduce(
              (sum, step) => sum + (Number.isFinite(step.cost?.[key]) ? step.cost[key] : 0),
              0,
            ),
          ]),
        );
        run.po_questions = steps.reduce(
          (sum, step) => sum + (Number.isFinite(step.po_questions) ? step.po_questions : 0),
          0,
        );
        run.steps = steps.map((step) => ({
          feature: step.feature,
          passed: step.tests?.passed ?? null,
          total: step.tests?.total ?? null,
        }));
      }
      checkIdentity(run);
      for (const shot of run.visual ?? []) {
        for (const key of ['mockup', 'result', 'diff']) {
          if (typeof shot[key] !== 'string') throw Error('invalid visual path');
          const source = path.resolve(path.dirname(file), shot[key]);
          const relative = path.relative(resultsDir, source);
          if (relative.startsWith('..') || path.isAbsolute(relative))
            throw Error('visual path outside results');
          const target = path.join(dest, relative);
          await mkdir(path.dirname(target), { recursive: true });
          await copyFile(source, target);
          shot[key] = '/results/' + relative.split(path.sep).map(encodeURIComponent).join('/');
        }
      }
      delete run.canary;
      runs.push(run);
    } catch (e) {
      console.warn(`Skipping ${file}: ${e.message}`);
    }
  }

  await mkdir(path.join(root, 'src/generated'), { recursive: true });
  const approaches = await buildApproaches(resultsDir);
  const kpis = await readKpis(kpiDir);
  await writeFile(
    path.join(root, 'src/generated/data.json'),
    JSON.stringify(
      {
        copy,
        runs,
        repoPublic,
        gitRef: process.env.VERCEL_GIT_COMMIT_REF || 'main',
        approaches: approaches.map((a) => a.name),
        hiddenTests: await countHiddenTests(),
        needs: await readNeeds(),
        kpis,
      },
      null,
      2,
    ),
  );
  console.log(
    `Built data: ${runs.length} runs from ${path.relative(root, resultsDir) || '.'}; repo public: ${repoPublic}`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await buildData();
