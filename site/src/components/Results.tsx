import { useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { send } from '../usage';
import { aggregate, type Group, type Run } from '../aggregate';
import { approachColor, compact, configName, copy, fmt, needs } from '../site';
import { Hl, SectionHead } from './common';

const CASES = ['greenfield', 'brownfield', 'security', 'project-life', 'pokemon-battle'];
const PROTOCOLS = ['one-shot', 'chain'];
const MEASURES = [
  'Functional quality',
  'Visual fidelity',
  'Code quality',
  'Cost',
  'Resumption',
  'Questions',
];
const CONTEXT = ['Asked', 'Expected', 'Given to the agent'];

/** What the agent was asked, what the hidden tests check and what it started from, from the case copy. */
function CaseContext({ name }: { name: string }) {
  const item =
    copy.Cases.children[
      name === 'project-life'
        ? 'Run control'
        : name === 'pokemon-battle'
          ? 'Pokemon battle'
          : name.charAt(0).toUpperCase() + name.slice(1)
    ];
  return (
    <dl className="caseContext">
      {CONTEXT.map((field) => (
        <div key={field}>
          <dt>{field}</dt>
          <dd>{item[field]}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The instruction the agent received, word for word, folded under the case context. */
function CaseNeed({ name }: { name: string }) {
  const blocks = needs[name];
  if (!blocks?.length) return null;
  return (
    <details className="caseNeed">
      <summary>Read the need given to the agent</summary>
      <div className="caseNeedText" lang={name === 'security' ? 'fr' : undefined}>
        {blocks.map((b, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: Ordered blocks can repeat.
            key={i}
            className={b.env ? 'caseNeedEnv' : 'caseNeedMain'}
            // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML is built from repository case instructions.
            dangerouslySetInnerHTML={{ __html: b.html }}
          />
        ))}
      </div>
    </details>
  );
}

function Bars({
  groups,
  value,
  text,
  max,
}: {
  groups: Group[];
  value: (g: Group) => number | null;
  text: (g: Group) => ReactNode;
  max?: number;
}) {
  const top = max ?? Math.max(1e-9, ...groups.map((g) => value(g) ?? 0));
  return (
    <div className="bars">
      {groups.map((g) => {
        const v = value(g);
        const pct = v == null ? 0 : Math.max(1.5, (v / top) * 100);
        return (
          <div className="barRow" key={g.label}>
            <div className="barLabel">
              <span className="dot" style={{ background: approachColor(g.approach) }} />
              {configName(g.harness, g.approach, g.protocol)}
            </div>
            <div className="barTrack">
              <motion.div
                className="barFill"
                style={{ background: approachColor(g.approach) }}
                initial={{ width: 0 }}
                whileInView={{ width: `${pct}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="barValue">{text(g)}</div>
          </div>
        );
      })}
    </div>
  );
}

const Quality = ({ g }: { g: Group }) => (
  <span className="quality">tests {fmt(g.quality, 0)}%</span>
);

function Gallery({ groups }: { groups: Group[] }) {
  const available = groups.filter((g) => g.runs.some((r) => r.visual?.length));
  const [selected, setSelected] = useState('');
  const [page, setPage] = useState('');
  const [width, setWidth] = useState(0);
  const [wipe, setWipe] = useState(50);
  if (!available.length) return null;

  const group = available.find((g) => g.label === selected) ?? available[0];
  const shots = group.runs.flatMap((r) => r.visual ?? []);
  const pages = [...new Set(shots.map((s) => s.page))];
  const currentPage = pages.includes(page) ? page : pages[0];
  const widths = [
    ...new Set(shots.filter((s) => s.page === currentPage).map((s) => s.viewport)),
  ].sort((a, b) => b - a);
  const currentWidth = widths.includes(width) ? width : widths[0];
  const pageShots = shots.filter((s) => s.page === currentPage && s.viewport === currentWidth);
  const shot = pageShots[0];
  if (!shot) return null;
  const ssim = pageShots.reduce((a, s) => a + s.ssim, 0) / pageShots.length;

  return (
    <div className="gallery">
      <div className="chips">
        {available.map((g) => (
          <button
            type="button"
            key={g.label}
            className={g === group ? 'chip on' : 'chip'}
            onClick={() => setSelected(g.label)}
          >
            <span className="dot" style={{ background: approachColor(g.approach) }} />
            {configName(g.harness, g.approach, g.protocol)}
          </button>
        ))}
      </div>
      <div className="chips">
        {pages.map((p) => (
          <button
            type="button"
            key={p}
            className={p === currentPage ? 'chip on' : 'chip'}
            onClick={() => setPage(p)}
          >
            {p}
          </button>
        ))}
        {widths.map((w) => (
          <button
            type="button"
            key={w}
            className={w === currentWidth ? 'chip on' : 'chip'}
            onClick={() => setWidth(w)}
          >
            {w}px
          </button>
        ))}
        <span className="ssim">SSIM {fmt(ssim, 3)}</span>
      </div>
      <div className="galleryBody">
        <figure className="wipe">
          <div className="wipeStage">
            <img src={shot.result} alt={`Result, ${currentPage} at ${currentWidth}px`} />
            <img
              src={shot.mockup}
              alt={`Mockup, ${currentPage} at ${currentWidth}px`}
              className="wipeTop"
              style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }}
            />
            <span className="wipeHandle" style={{ left: `${wipe}%` }} />
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={wipe}
            onChange={(e) => setWipe(Number(e.target.value))}
            aria-label="Mockup / result"
          />
          <figcaption>
            <span>mockup</span>
            <span>result</span>
          </figcaption>
        </figure>
        <figure className="diff">
          <img src={shot.diff} alt={`Difference, ${currentPage} at ${currentWidth}px`} />
          <figcaption>
            <span>diff</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

const CODE_COLUMNS = [
  ['lint', 'lint errors'],
  ['complexity', 'complexity'],
  ['duplication', 'duplication %'],
  ['judge', 'LLM judge'],
] as const;

// One row per configuration; each cell shows its value with a small bar scaled to the column maximum.
function CodeTable({ groups }: { groups: Group[] }) {
  const columns = CODE_COLUMNS.filter(([f]) => groups.some((g) => g[f] != null));
  const max = Object.fromEntries(
    columns.map(([f]) => [f, Math.max(1e-9, ...groups.map((g) => g[f] ?? 0))]),
  );
  return (
    // biome-ignore lint/a11y/useSemanticElements: The responsive CSS-grid table retains its table roles at narrow widths.
    <div
      className="codeTable"
      role="table"
      style={{ '--code-columns': columns.length } as React.CSSProperties}
    >
      {/* biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: Static grid table rows are not interactive. */}
      <div className="codeRow codeHead" role="row">
        {/* biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: Static grid table headers are not interactive. */}
        <span role="columnheader" />
        {columns.map(([f, label]) => (
          // biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: Static grid table headers are not interactive.
          <span key={f} role="columnheader">
            {label}
          </span>
        ))}
      </div>
      {groups.map((g) => (
        // biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: Static grid table rows are not interactive.
        <div className="codeRow" role="row" key={g.label}>
          {/* biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: Static grid table headers are not interactive. */}
          <span className="barLabel" role="rowheader">
            <span className="dot" style={{ background: approachColor(g.approach) }} />
            {configName(g.harness, g.approach, g.protocol)}
          </span>
          {columns.map(([f, label]) => (
            // biome-ignore lint/a11y/useSemanticElements: Grid cells preserve the responsive table layout.
            <span className="codeCell" role="cell" key={f} data-label={label}>
              <b>{fmt(g[f])}</b>
              <i
                style={{
                  width: `${g[f] == null ? 0 : (100 * (g[f] as number)) / max[f]}%`,
                  background: approachColor(g.approach),
                }}
              />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function SledChart({ groups }: { groups: Group[] }) {
  const present = PROTOCOLS.filter((p) => groups.some((g) => g.protocol === p));
  const [selected, setProtocol] = useState(present[0]);
  const protocol = present.includes(selected) ? selected : present[0];
  const other = present.find((p) => p !== protocol);
  const hasOther = groups.some((g) => g.protocol === other && g.quality != null);
  const configs = [...new Map(groups.map((g) => [`${g.harness}\0${g.approach}`, g])).values()];
  return (
    <div className="sledChart">
      <div className="sledHead">
        {present.length > 1 && (
          // biome-ignore lint/a11y/useSemanticElements: The labeled button group is not a form fieldset.
          <div className="toggle" role="group" aria-label="Protocol">
            {present.map((p) => (
              <button
                type="button"
                key={p}
                aria-pressed={p === protocol}
                onClick={() => setProtocol(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
        <span className="chartLabel">
          wall = all hidden tests passed{hasOther && ` · dashed = ${other}`}
        </span>
      </div>
      {configs.map((config, index) => {
        const same = (g: Group) => g.harness === config.harness && g.approach === config.approach;
        const current = groups.find((g) => same(g) && g.protocol === protocol);
        const ghost = groups.find((g) => same(g) && g.protocol === other);
        const delta =
          current?.passed != null && ghost?.passed != null ? current.passed - ghost.passed : null;
        return (
          <div className="sledLane" key={`${config.harness}-${config.approach}`}>
            <div className="sledLabel">
              SLED {String(index + 1).padStart(2, '0')} ·{' '}
              {configName(config.harness, config.approach)}
            </div>
            <div className="sledTrack" aria-hidden="true">
              <div className="sledWall" />
              <motion.div
                className={`chartSled${current ? '' : ' parked'}`}
                initial={false}
                animate={{ left: `${Math.min(100, Math.max(0, current?.quality ?? 0))}%` }}
                transition={{ duration: 1.1, ease: [0.2, 0.9, 0.1, 1] }}
              />
              {ghost?.quality != null && (
                <motion.div
                  className="chartGhost"
                  initial={false}
                  animate={{ left: `${Math.min(100, Math.max(0, ghost.quality))}%` }}
                  transition={{ duration: 1.1, ease: [0.2, 0.9, 0.1, 1] }}
                />
              )}
            </div>
            <div className="sledValue">
              {current ? (
                <>
                  <b>
                    {fmt(current.passed)}/{fmt(current.total)}
                  </b>{' '}
                  n={current.n}
                  {delta != null && (
                    <span className="delta">
                      {' '}
                      {delta > 0 ? '+' : ''}
                      {fmt(delta)} vs {other}
                    </span>
                  )}
                </>
              ) : (
                'runs in progress'
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Chart({
  name,
  groups,
  resumption,
}: {
  name: string;
  groups: Group[];
  resumption: ReturnType<typeof aggregate>['resumption'];
}) {
  switch (name) {
    case 'Functional quality':
      return <SledChart groups={groups} />;
    case 'Visual fidelity':
      return <Gallery groups={groups} />;
    case 'Code quality':
      return <CodeTable groups={groups} />;
    case 'Cost':
      return (
        <div className="subCharts">
          <div>
            <div className="chartLabel">tokens (input + output)</div>
            <Bars
              groups={groups}
              value={(g) => g.tokens}
              text={(g) => (
                <>
                  {compact(g.tokens)} · <Quality g={g} />
                </>
              )}
            />
          </div>
          <div>
            <div className="chartLabel">duration</div>
            <Bars
              groups={groups}
              value={(g) => g.duration}
              text={(g) => (
                <>
                  {fmt(g.duration == null ? null : g.duration / 60)} min · <Quality g={g} />
                </>
              )}
            />
          </div>
        </div>
      );
    case 'Resumption':
      return (
        <div className="pairs">
          {resumption.map((r) => (
            <div className="pair" key={r.label}>
              <div className="barLabel">
                <span className="dot" style={{ background: approachColor(r.approach) }} />
                {configName(r.harness, r.approach)}
                <b className="gap">
                  {r.gap == null ? '—' : `${r.gap > 0 ? '+' : ''}${fmt(r.gap, 0)} pts`}
                </b>
              </div>
              {(
                [
                  ['one-shot', r.one],
                  ['chain', r.chain],
                ] as const
              ).map(([label, v]) => (
                <div className="pairRow" key={label}>
                  <span className="pairName">{label}</span>
                  <div className="barTrack">
                    <motion.div
                      className={`barFill ${label}`}
                      style={{ background: approachColor(r.approach) }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${v ?? 0}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9 }}
                    />
                  </div>
                  <span className="barValue">{v == null ? '—' : `${fmt(v, 0)}%`}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    case 'Questions':
      return (
        <Bars
          groups={groups}
          value={(g) => g.questions}
          text={(g) => `${fmt(g.questions)} questions`}
        />
      );
    default:
      return null;
  }
}

function TicketChart({ groups }: { groups: Group[] }) {
  return (
    <div className="ticketChart">
      {groups.flatMap((g) =>
        g.runs
          .filter((r) => r.steps?.length)
          .map((run) => (
            <div className="ticketRow" key={`${g.label}-${run.rep}`}>
              <div className="barLabel">
                <span className="dot" style={{ background: approachColor(g.approach) }} />
                {configName(g.harness, g.approach, g.protocol)}
                {g.n > 1 && ` · rep ${run.rep}`}
              </div>
              <div className="ticketBars">
                {(run.steps as NonNullable<Run['steps']>).map((step) => {
                  const value = `${step.passed ?? '—'}/${step.total ?? '—'}`;
                  const height =
                    step.total && step.passed != null
                      ? Math.max(0, Math.min(100, (100 * step.passed) / step.total))
                      : 0;
                  return (
                    <div
                      className="ticketColumn"
                      role="img"
                      key={step.feature}
                      title={`Ticket ${step.feature}: ${value}`}
                      aria-label={`Ticket ${step.feature}: ${value}`}
                    >
                      <div className="ticketTrack">
                        <i
                          style={{ height: `${height}%`, background: approachColor(g.approach) }}
                        />
                      </div>
                      <span>{step.feature}</span>
                    </div>
                  );
                })}
              </div>
              <div className="ticketLast">
                {(run.steps as NonNullable<Run['steps']>).at(-1)?.passed ?? '—'}/
                {(run.steps as NonNullable<Run['steps']>).at(-1)?.total ?? '—'}
              </div>
            </div>
          )),
      )}
    </div>
  );
}

function InProgress() {
  return (
    <div className="inProgress" role="status">
      <span className="pulse" aria-hidden />
      <span>runs in progress</span>
    </div>
  );
}

export function Results({ runs }: { runs: Run[] }) {
  const m = copy.Measures;
  const firstWithRuns = CASES.find((c) => runs.some((r) => r.case === c)) ?? CASES[0];
  const [selected, setSelected] = useState(firstWithRuns);
  const { groups, failed, resumption } = aggregate(runs, selected);
  const empty = groups.length === 0;
  const hasVisual = groups.some((g) => g.runs.some((r) => r.visual?.length));

  return (
    <section className="section" id="results">
      <SectionHead section={m} index="04" />
      <div className="caseBar">
        <div className="toggle caseTabs" role="tablist" aria-label="Case">
          {CASES.map((c) => (
            <button
              type="button"
              key={c}
              role="tab"
              aria-selected={c === selected}
              onClick={() => {
                setSelected(c);
                send('view', [`case-${c}`]);
              }}
            >
              {c === 'project-life' ? 'run control' : c}
              {runs.some((r) => r.case === c) ? '' : <span className="soon"> · in progress</span>}
            </button>
          ))}
        </div>
      </div>
      <CaseContext name={selected} />
      <CaseNeed name={selected} />

      {empty && <InProgress />}

      <div className={empty ? 'measures waiting' : 'measures'}>
        {MEASURES.filter(
          (name) =>
            (name !== 'Resumption' || (selected !== 'project-life' && resumption.length > 0)) &&
            (empty || name !== 'Visual fidelity' || hasVisual),
        ).map((name, i) => {
          const item = m.children[name];
          return (
            <motion.div
              className="measure"
              key={name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.7, delay: empty ? i * 0.06 : 0 }}
            >
              <div className="measureHead">
                <span className="measureNo">0{i + 1}</span>
                <h3>
                  <Hl text={item.Title} />
                </h3>
                <p>{item.Line}</p>
              </div>
              {!empty && (
                <div className="chart">
                  <Chart name={name} groups={groups} resumption={resumption} />
                </div>
              )}
            </motion.div>
          );
        })}

        {!empty && selected === 'project-life' && (
          <div className="measure">
            <div className="measureHead">
              <span className="measureNo">12</span>
              <h3>After each ticket</h3>
              <p>Hidden tests passed after each session, per run.</p>
            </div>
            <div className="chart">
              <TicketChart groups={groups} />
            </div>
          </div>
        )}
        {!empty && selected === 'security' && (
          <div className="measure">
            <div className="measureHead">
              <span className="measureNo">sec</span>
              <h3>
                Advisory <span className="accent">checks passed</span>
              </h3>
            </div>
            <div className="chart">
              <Bars
                groups={groups}
                value={(g) => g.securityRate}
                max={100}
                text={(g) =>
                  `${fmt(g.fixed)} checks passed · ${fmt(g.advisories)} advisories · ${fmt(g.falsePositives)} false positives (mean counts)`
                }
              />
            </div>
          </div>
        )}
      </div>

      {failed.length > 0 && (
        <div className="failures">
          <div className="chartLabel">failed runs</div>
          {failed.map((r) => (
            <p key={`${r.harness}-${r.approach}-${r.protocol}-${r.rep}`}>
              {configName(r.harness, r.approach, r.protocol)} · rep {r.rep} — {r.error}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
