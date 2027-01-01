import type { CSSProperties } from 'react';
import { useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { APPROACH_ORDER, copy, displayName, compact, fmt } from './site';
import { GhMark, SectionHead, useCycle } from './components/common';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

type Step = {
  i: number;
  kind: string;
  label: string;
  phase: string;
  paths?: string[];
  questions?: number;
};
type Phase = {
  phase: 'po' | 'spec' | 'code' | 'tests';
  start: number;
  end: number;
  questions: number;
  tests: number;
  skills: string[];
  files: string[];
};
type SpecFile = { path: string; bytes: number; kind: 'repo' | 'plan'; url: string };
type Rep = {
  rep: number;
  passed: number | null;
  total: number | null;
  tokens: number | null;
  duration_s: number | null;
  po_questions: number | null;
  startContext: number | null;
  peakContext: number | null;
  skillsCalled: string[];
  firstSkillCall: string[];
  firstPoStep: number | null;
  firstSpecWriteStep: number | null;
  specFiles: number | null;
  specBytes: number | null;
  curve: number[];
};
type Manifest = {
  files: { path: string; bytes: number }[];
  skills: { name: string; kind: string; path: string; bytes: number; description: string }[];
};
type Harness = {
  reps: Rep[];
  representative: number;
  timeline: Step[];
  phases: Phase[];
  specs: { url: string; files: SpecFile[] } | null;
  curve: number[];
  otherCurves: number[][];
  files: { path: string; doc: boolean }[];
  loadedSkills: string[];
};
export type Approach = {
  name: string;
  version: string;
  plan_mode: boolean;
  prompt: string;
  setupByHarness: Record<string, Manifest | null>;
  harnesses: Record<string, Harness>;
};
const agents = ['claude-code', 'codex'];
const text = copy['Approach pages'];
const mean = (a: (number | null)[]) => {
  const present = a.filter((v): v is number => v !== null);
  return present.length ? present.reduce((x, y) => x + y, 0) / present.length : null;
};
const score = (r: Rep) => (r.total && r.passed !== null ? (r.passed / r.total) * 100 : null);
const rep = (h: Harness) => h.reps.find((r) => r.rep === h.representative) as Rep;
function Topbar() {
  return (
    <nav className="topbar">
      <a className="brand" href="/">
        havesome-sdd
      </a>
      <div className="navLinks">
        <a href="/#method">Method</a>
        <a href="/#results">Results</a>
        <a href="/approaches">Approaches</a>
      </div>
    </nav>
  );
}
function Head({ title, line, index }: { title: string; line: string; index: string }) {
  return <SectionHead index={index} section={{ Label: text.Label, Title: title, Line: line }} />;
}
function Workflow({ h, agent, mini = false }: { h: Harness; agent: string; mini?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useCycle(
    ref,
    Math.max(h.timeline.length, 1),
    8000 / Math.max(h.timeline.length, 1),
  );
  const r = rep(h);
  const firstTest = h.timeline.findIndex((step) => step.kind === 'check');
  const milestones = h.timeline.flatMap((step, index) => {
    if (step.kind === 'skill') return [{ index, label: step.label }];
    if (step.kind === 'po')
      return [{ index, label: `PO answers ${plural(step.questions ?? 0, 'question')}` }];
    if (index === firstTest) return [{ index, label: 'first test run' }];
    return [];
  });
  let skillNumber = 0;
  return (
    <div ref={ref} className={'workflow ' + (mini ? 'mini' : '')}>
      {!mini && (
        <div className="chartLabel">
          {displayName(agent)} · rep {r.rep} · {r.passed}/{r.total} tests
        </div>
      )}
      <div className="phaseBands">
        {h.phases.map((band, bandIndex) => (
          <div
            className="phaseGroup"
            key={band.start}
            style={{ '--steps': band.end - band.start + 1 } as CSSProperties}
          >
            {bandIndex > 0 && (
              <span className="phaseArrow" aria-hidden="true">
                →
              </span>
            )}
            <div
              className={`phaseBand ${active >= band.start ? 'lit' : ''} ${active >= band.start && active <= band.end ? 'current' : ''}`}
              title={{ po: 'PO questions', spec: 'Spec', code: 'Code', tests: 'Tests' }[band.phase]}
              // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard focus reveals the phase details.
              tabIndex={0}
            >
              <div className="phaseName">
                {mini && band.end - band.start < 3
                  ? ''
                  : (mini
                      ? { po: 'PO', spec: 'Spec', code: 'Code', tests: 'Tests' }
                      : { po: 'PO questions', spec: 'Spec', code: 'Code', tests: 'Tests' })[
                      band.phase
                    ]}
              </div>
              <div className="ticksGrid">
                {h.timeline.slice(band.start, band.end + 1).map((step) => {
                  const index = step.i;
                  const number = step.kind === 'skill' ? ++skillNumber : null;
                  return (
                    <div
                      key={index}
                      className={`approachTick ${step.kind} ${index <= active ? 'lit' : ''} ${index === active ? 'playhead' : ''}`}
                      title={step.label}
                    >
                      {!mini && number !== null && <span className="skillBadge">{number}</span>}
                    </div>
                  );
                })}
              </div>
              <div className="phaseDetail">
                <div>
                  Steps {band.start + 1}–{band.end + 1}
                </div>
                {band.skills.length > 0 && <div>Skills: {band.skills.join(', ')}</div>}
                {band.files.length > 0 && <div>Files: {band.files.join(', ')}</div>}
                {band.tests > 0 && <div>Test runs: {band.tests}</div>}
                {band.questions > 0 && <div>PO questions answered: {band.questions}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>
      {!mini && (
        <>
          <div className="workflowReadout" aria-live="off">
            #{active + 1} · {h.timeline[active]?.label ?? 'Not recorded'}
          </div>
          <ol className="milestones" aria-label="Workflow milestones">
            {milestones.map(({ index, label }) => (
              <li className={index <= active ? 'lit' : ''} key={index}>
                #{index + 1} · {label}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

type TreeFile = { path: string; bytes?: number; doc?: boolean; url?: string };
type TreeNode = { folders: Map<string, TreeNode>; files: TreeFile[] };
function makeTree(files: TreeFile[]): TreeNode {
  const root: TreeNode = { folders: new Map(), files: [] };
  for (const file of files) {
    const parts = file.path.split('/');
    let node = root;
    for (const part of parts.slice(0, -1)) {
      if (!node.folders.has(part)) node.folders.set(part, { folders: new Map(), files: [] });
      node = node.folders.get(part) as TreeNode;
    }
    node.files.push(file);
  }
  return root;
}
function allFiles(node: TreeNode): TreeFile[] {
  return [...node.files, ...[...node.folders.values()].flatMap(allFiles)];
}
function TreeBranch({
  node,
  depth = 0,
  expand = false,
}: {
  node: TreeNode;
  depth?: number;
  expand?: boolean;
}) {
  return (
    <ul>
      {[...node.folders].map(([name, child]) => {
        const files = allFiles(child);
        const bytes = files.reduce((total, file) => total + (file.bytes ?? 0), 0);
        return (
          <li key={name}>
            <details open={expand || depth === 0 ? true : undefined}>
              <summary>
                {name}/{' '}
                <small>
                  {plural(files.length, 'file')}
                  {files.some((file) => file.bytes != null) ? ` · ${fmt(bytes / 1024)} KB` : ''}
                </small>
              </summary>
              <TreeBranch node={child} depth={depth + 1} expand={expand} />
            </details>
          </li>
        );
      })}
      {node.files.map((file) => (
        <li className={file.doc ? 'doc' : ''} key={file.path}>
          {file.url ? (
            <a href={file.url} target="_blank" rel="noreferrer">
              {file.url.startsWith('https://github.com/') && <GhMark />}
              {file.path.split('/').pop()} ↗
            </a>
          ) : (
            file.path.split('/').pop()
          )}
          {file.bytes != null && <small> · {fmt(file.bytes / 1024)} KB</small>}
        </li>
      ))}
    </ul>
  );
}
function Tree({ files, expand = false }: { files: TreeFile[]; expand?: boolean }) {
  return (
    <div className="fileTree">
      <TreeBranch node={makeTree(files)} expand={expand} />
    </div>
  );
}
const contextMax = (a: Approach) =>
  Math.max(1, ...Object.values(a.harnesses).flatMap((h) => [h.curve, ...h.otherCurves].flat()));

// One y scale per page (`max`), so both agents' curves compare at a glance.
function ContextChart({ h, agent, max }: { h: Harness; agent: string; max: number }) {
  const coords = (curve: number[]) =>
    curve
      .map(
        (v, i) =>
          `${40 + (curve.length === 1 ? 0 : (i / (curve.length - 1)) * 550)},${175 - (v / max) * 150}`,
      )
      .join(' ');
  const peak = Math.max(...h.curve),
    pi = h.curve.indexOf(peak),
    px = 40 + (h.curve.length === 1 ? 0 : (pi / (h.curve.length - 1)) * 550),
    py = 175 - (peak / max) * 150;
  const id = `dither-${agent}`;
  return (
    <div className="contextChart">
      <h3>{displayName(agent)}</h3>
      <svg
        viewBox="0 0 620 210"
        role="img"
        aria-label={`${displayName(agent)} context: start ${h.curve[0] ?? 0}, peak ${peak} tokens`}
      >
        <defs>
          <pattern id={id} patternUnits="userSpaceOnUse" width="8" height="8">
            {[0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
              (v, i) =>
                v < 6 && (
                  <circle
                    key={v}
                    cx={(i % 4) * 2 + 1}
                    cy={Math.floor(i / 4) * 2 + 1}
                    r=".65"
                    fill="var(--amber)"
                  />
                ),
            )}
          </pattern>
        </defs>
        <text x="0" y="27">
          {fmt(max / 1000)}k
        </text>
        <text x="12" y="180">
          0k
        </text>
        <line x1="40" x2="590" y1="175" y2="175" stroke="var(--line)" />
        {h.otherCurves.map((c, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: Curves may be identical and retain fixed series positions.
          <polyline key={i} points={coords(c)} fill="none" stroke="var(--dim)" opacity=".25" />
        ))}
        {h.curve.length > 0 && (
          <>
            <polygon points={`40,175 ${coords(h.curve)} 590,175`} fill={`url(#${id})`} />
            <polyline points={coords(h.curve)} fill="none" stroke="var(--amber)" strokeWidth="2" />
            <circle cx="40" cy={175 - (h.curve[0] / max) * 150} r="4" fill="var(--cyan)" />
            <text x="44" y={Math.max(14, 165 - (h.curve[0] / max) * 150)}>
              start {compact(h.curve[0])}
            </text>
            <circle cx={px} cy={py} r="4" fill="var(--ivory)" />
            <text x={Math.min(px + 5, 520)} y={Math.max(14, py - 8)}>
              peak {compact(peak)}
            </text>
          </>
        )}
      </svg>
      <p className="srOnly">
        Start {h.curve[0] ?? 'not recorded'} tokens; peak {h.curve.length ? peak : 'not recorded'}{' '}
        tokens.
      </p>
    </div>
  );
}
function Stats({ h }: { h: Harness }) {
  const r = h.reps;
  return (
    <>
      {fmt(mean(r.map(score)))}% score · {compact(mean(r.map((x) => x.tokens)))} tokens ·{' '}
      {fmt(mean(r.map((x) => (x.duration_s == null ? null : x.duration_s / 60))))} min ·{' '}
      {fmt(mean(r.map((x) => x.po_questions)))} PO questions · {r.length} runs
    </>
  );
}
export function ApproachPage({ approach: a }: { approach: Approach }) {
  const [selected, setSelected] = useState('claude-code');
  const h = a.harnesses[selected],
    manifest = a.setupByHarness[selected];
  const names = manifest?.skills?.map((s) => s.name) ?? h?.loadedSkills ?? [];
  return (
    <MotionConfig reducedMotion="never">
      <Topbar />
      <main className="approachPage">
        <header className="section approachHeader">
          <div className="eyebrow">Approach</div>
          <h1>{displayName(a.name)}</h1>
          <p className="fine">
            {a.version}
            {a.plan_mode && ' · plan mode'}
          </p>
          {agents.map(
            (agent) =>
              a.harnesses[agent] && (
                <p className="approachStats" key={agent}>
                  {displayName(agent)} · <Stats h={a.harnesses[agent]} />
                </p>
              ),
          )}
          <a className="approachBack" href="/approaches">
            ← All approaches
          </a>
        </header>
        <section className="section">
          <Head index="01" title={text['Workflow title']} line={text['Workflow line']} />
          {agents.map(
            (agent) =>
              a.harnesses[agent] && <Workflow key={agent} agent={agent} h={a.harnesses[agent]} />,
          )}
          <div className="legend">
            {['skill', 'po', 'write', 'check', 'read', 'subagent', 'other'].map((k) => (
              <span key={k}>
                <i className={k} />
                {k}
              </span>
            ))}
          </div>
        </section>
        <section className="section">
          <Head index="02" title={text['Specs title']} line={text['Specs line']} />
          <div className="toggle">
            {agents.map((agent) => (
              <button
                type="button"
                key={agent}
                aria-pressed={selected === agent}
                onClick={() => setSelected(agent)}
              >
                {displayName(agent)}
              </button>
            ))}
          </div>
          {!h?.specs ? (
            <p>Not recorded</p>
          ) : (
            <div className="specsEnd">
              {h.specs.files.some((f) => f.kind === 'repo') ? (
                <Tree expand files={h.specs.files.filter((f) => f.kind === 'repo')} />
              ) : (
                <p className="noSpecs">No spec files in the repository.</p>
              )}
              {h.specs.files.some((f) => f.kind === 'plan') && (
                <div className="sessionPlan">
                  <h3>The plan stayed in the agent session</h3>
                  <Tree expand files={h.specs.files.filter((f) => f.kind === 'plan')} />
                </div>
              )}
              {h.specs.files.length > 0 && (
                <a className="allSpecs" href={h.specs.url} target="_blank" rel="noreferrer">
                  <GhMark />
                  Read all specs on GitHub ↗
                </a>
              )}
            </div>
          )}
          {h && (
            <p className="runSpecs">
              {h.reps
                .map(
                  (r) =>
                    `rep ${r.rep} · ${r.specFiles == null ? 'Not recorded' : `${plural(r.specFiles, 'file')} · ${fmt((r.specBytes ?? 0) / 1024)} KB`}`,
                )
                .join(' · ')}
            </p>
          )}
        </section>
        <section className="section">
          <Head index="03" title={text['Files title']} line={text['Files line']} />
          <div className="toggle">
            {agents.map((agent) => (
              <button
                type="button"
                key={agent}
                aria-pressed={selected === agent}
                onClick={() => setSelected(agent)}
              >
                {displayName(agent)}
              </button>
            ))}
          </div>
          <div className="fileColumns">
            <div>
              <h3>Installed by setup</h3>
              {a.plan_mode ? (
                <p>Nothing: native plan mode is a flag of the agent.</p>
              ) : manifest ? (
                <Tree files={manifest.files} />
              ) : (
                <p>Not recorded</p>
              )}
            </div>
            <div>
              <h3>Written during the run</h3>
              {h ? <Tree files={h.files} /> : <p>Not recorded</p>}
            </div>
          </div>
        </section>
        <section className="section">
          <Head index="04" title={text['Skills title']} line={text['Skills line']} />
          <div className="toggle">
            {agents.map((agent) => (
              <button
                type="button"
                key={agent}
                aria-pressed={selected === agent}
                onClick={() => setSelected(agent)}
              >
                {displayName(agent)}
              </button>
            ))}
          </div>
          <p className="chartLabel skillsOffered">
            Loaded at start: {h ? compact(rep(h).startContext) + ' tokens' : 'not recorded'}
          </p>
          <p className="chartLabel skillsOffered">
            Offered at start: {h ? h.loadedSkills.join(', ') || 'None' : 'Not recorded'}
          </p>
          <div className="chips skillChips">
            {names.length ? (
              names.map((name) => {
                const n = h?.reps.filter((r) => r.skillsCalled.includes(name)).length ?? 0;
                const called = h?.reps
                  .find((r) => r.rep === h.representative)
                  ?.skillsCalled.includes(name);
                return (
                  <span className={'chip ' + (called ? 'called' : '')} key={name}>
                    {name} · called in {n}/{h?.reps.length ?? 0} runs
                  </span>
                );
              })
            ) : (
              <span className="chartLabel">{manifest ? 'None' : 'Not recorded'}</span>
            )}
          </div>
          <div className="promptBlock">
            <div className="chartLabel">
              {a.plan_mode && !a.prompt ? 'Agent starts in plan mode' : 'First message prefix'}
            </div>
            {a.prompt && <blockquote>{a.prompt}</blockquote>}
          </div>
        </section>
        <section className="section">
          <Head index="05" title={text['Context title']} line={text['Context line']} />
          {agents.map(
            (agent) =>
              a.harnesses[agent] && (
                <ContextChart
                  key={agent}
                  h={a.harnesses[agent]}
                  agent={agent}
                  max={contextMax(a)}
                />
              ),
          )}
        </section>
      </main>
    </MotionConfig>
  );
}
export function ComparePage({ approaches }: { approaches: Approach[] }) {
  const order = APPROACH_ORDER;
  const sorted = [...approaches].sort((a, b) => {
    const ai = order.indexOf(a.name),
      bi = order.indexOf(b.name);
    return (
      (ai < 0 ? order.length : ai) - (bi < 0 ? order.length : bi) || a.name.localeCompare(b.name)
    );
  });
  return (
    <MotionConfig reducedMotion="never">
      <Topbar />
      <main className="section">
        <div className="eyebrow">{text.Label}</div>
        <h1 className="findingTitle">{text['Compare title']}</h1>
        <p className="lead">{text['Compare line']}</p>
        <div className="compareGrid">
          {sorted.map((a) => {
            const m = a.setupByHarness['claude-code'],
              h = a.harnesses['claude-code'];
            return (
              <article className="compareColumn" key={a.name}>
                <h2>
                  <a href={`/approaches/${encodeURIComponent(a.name)}`}>{displayName(a.name)} ↗</a>
                </h2>
                <div className="compareRow">
                  {h ? <Workflow h={h} agent="claude-code" mini /> : 'Not recorded'}
                </div>
                <div className="compareRow">
                  <span className="chartLabel">Installed files</span>
                  <p>
                    {m
                      ? m.files.length
                        ? `${m.files.length} · ${fmt(m.files.reduce((n, f) => n + f.bytes, 0) / 1024)} KB`
                        : 'nothing to install'
                      : 'Not recorded'}
                  </p>
                </div>
                <div className="compareRow">
                  <span className="chartLabel">Specs at the end</span>
                  <p>
                    {!h?.specs
                      ? 'Not recorded'
                      : h.specs.files.length === 0
                        ? 'none in the repository'
                        : h.specs.files.some((f) => f.kind === 'plan') &&
                            !h.specs.files.some((f) => f.kind === 'repo')
                          ? 'none in the repository · plan in the session'
                          : `${plural(h.specs.files.length, 'file')} · ${fmt(h.specs.files.reduce((n, f) => n + f.bytes, 0) / 1024)} KB`}
                  </p>
                </div>
                <div className="compareRow">
                  <span className="chartLabel">Skills installed / called</span>
                  <p>
                    {m
                      ? `${m.skills.length} / ${h ? rep(h).skillsCalled.length : '—'}`
                      : 'Not recorded'}
                  </p>
                </div>
                {agents.map((agent) => (
                  <div className="compareRow" key={agent}>
                    <span className="chartLabel">{displayName(agent)} · start / peak</span>
                    <p>
                      {a.harnesses[agent]
                        ? `${compact(rep(a.harnesses[agent]).startContext)} / ${compact(rep(a.harnesses[agent]).peakContext)} tokens`
                        : 'Not recorded'}
                    </p>
                    <span className="chartLabel">Mean score</span>
                    <p>
                      {a.harnesses[agent]
                        ? `${fmt(mean(a.harnesses[agent].reps.map(score)))}%`
                        : 'Not recorded'}
                    </p>
                  </div>
                ))}
              </article>
            );
          })}
        </div>
      </main>
    </MotionConfig>
  );
}
