import { motion } from 'motion/react';
import { configName, copy, fmt, kpis, type KpiHeadline } from '../site';
import { SectionHead } from './common';

const COMMANDS = [
  ['report', 'uv run sdd kpis report'],
  ['check', 'uv run sdd kpis check'],
  [
    'delta',
    'uv run sdd kpis delta --candidate ../results/project-life/claude-code__plan/chain/rep-1',
  ],
  ['freeze', 'uv run sdd kpis freeze --date YYYY-MM-DD'],
] as const;

const COMPARE = ['claude-code__plan', 'claude-code__spec-kit'] as const;

function ratio(value: string | null | undefined) {
  return value == null ? '—' : fmt(Number(value), 2);
}

function armLabel(arm: string) {
  const [harness, approach] = arm.split('__');
  return configName(harness, approach);
}

function ignoredLabel(value: boolean | null) {
  if (value === null) return 'no doc';
  return value ? 'ignored' : 'opened';
}

function headline(arm: string) {
  return kpis.headline.find((row) => row.arm === arm);
}

function chain(arm: string) {
  return kpis.features.find((row) => row.arm === arm);
}

function times(left: string | null | undefined, right: string | null | undefined) {
  if (left == null || right == null || Number(right) === 0) return '—';
  return `${fmt(Number(left) / Number(right), 2)}×`;
}

function CostBar({
  label,
  value,
  max,
  tone,
}: {
  label: string;
  value: string | null | undefined;
  max: number;
  tone: 'cyan' | 'amber';
}) {
  const amount = value == null ? null : Number(value);
  const width =
    amount == null || max <= 0 ? 0 : Math.max(amount === 0 ? 0 : 4, (amount / max) * 100);
  return (
    <div className="costBar">
      <span className="costBarLabel">{label}</span>
      <div className="costTrack">
        <motion.i
          className={`costFill ${tone}`}
          initial={{ width: 0 }}
          whileInView={{ width: `${width}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <b>{ratio(value)}</b>
    </div>
  );
}

function CostChart() {
  const plan = headline('claude-code__plan');
  const spec = headline('claude-code__spec-kit');
  if (!plan || !spec) return null;
  const chainMax = Math.max(Number(plan.tokens_per_passed), Number(spec.tokens_per_passed));
  const featureMax = Math.max(
    Number(plan.feature_12_tokens_per_passed),
    Number(spec.feature_12_tokens_per_passed),
  );
  return (
    <div className="kpiBlock">
      <h3>{copy.KPIs['Cost title']}</h3>
      <p>{copy.KPIs['Cost line']}</p>
      <div className="costChart">
        <div>
          <p className="chartLabel">12-feature chain</p>
          <CostBar
            label={armLabel(plan.arm)}
            value={plan.tokens_per_passed}
            max={chainMax}
            tone="cyan"
          />
          <CostBar
            label={armLabel(spec.arm)}
            value={spec.tokens_per_passed}
            max={chainMax}
            tone="amber"
          />
          <p className="ratioCallout">
            spec-kit chain costs {times(spec.tokens_per_passed, plan.tokens_per_passed)} the
            plan-mode chain.
          </p>
        </div>
        <div>
          <p className="chartLabel">Feature 12 alone</p>
          <CostBar
            label={armLabel(plan.arm)}
            value={plan.feature_12_tokens_per_passed}
            max={featureMax}
            tone="cyan"
          />
          <CostBar
            label={armLabel(spec.arm)}
            value={spec.feature_12_tokens_per_passed}
            max={featureMax}
            tone="amber"
          />
          <p className="ratioCallout">
            spec-kit feature 12 costs{' '}
            {times(spec.feature_12_tokens_per_passed, plan.feature_12_tokens_per_passed)} the
            plan-mode feature.
          </p>
        </div>
      </div>
      <ul className="kpiNotes">
        {kpis.indicative.arms.map((row) => (
          <li key={row.arm}>
            {armLabel(row.arm)}: chain {ratio(row.chain_tokens_per_passed)} against the earlier
            approximation {fmt(row.stated_tokens_per_passed, 0)} ({ratio(row.chain_minus_stated)}).
            Feature 12 alone is {ratio(row.feature_12_tokens_per_passed)}.
          </li>
        ))}
      </ul>
    </div>
  );
}

function TokenChart() {
  const plan = chain('claude-code__plan');
  const spec = chain('claude-code__spec-kit');
  const planHead = headline('claude-code__plan');
  const specHead = headline('claude-code__spec-kit');
  if (!plan || !spec || !planHead || !specHead) return null;
  const width = 640;
  const height = 320;
  const pad = { l: 0, r: 0, t: 0, b: 0 };
  const max = Math.max(
    ...plan.features.map((feature) => feature.tokens),
    ...spec.features.map((feature) => feature.tokens),
  );
  const x = (index: number) => pad.l + (index / 11) * (width - pad.l - pad.r);
  const y = (tokens: number) => pad.t + (1 - tokens / max) * (height - pad.t - pad.b);
  const line = (features: typeof plan.features) =>
    features
      .map((feature, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(feature.tokens)}`)
      .join(' ');
  const area = (features: typeof plan.features) =>
    `${line(features)} L ${x(features.length - 1)} ${height - pad.b} L ${x(0)} ${height - pad.b} Z`;
  const mid = (x(5) + x(6)) / 2;
  return (
    <div className="kpiBlock">
      <h3>Tokens across the 12 features</h3>
      <p>
        Input plus output tokens for each ticket. The dashed line separates the first six features
        from the last six.
      </p>
      <div className="tokenChartWrap">
        <div className="tokenY" aria-hidden>
          <span className="hi">{fmt(max, 0)}</span>
          <span className="mid">{fmt(max / 2, 0)}</span>
          <span className="lo">0</span>
        </div>
        <svg
          className="tokenChart"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Token progression for plan mode and spec-kit across 12 features"
        >
          <rect
            x={pad.l}
            y={pad.t}
            width={mid - pad.l}
            height={height - pad.t - pad.b}
            className="half early"
          />
          <rect
            x={mid}
            y={pad.t}
            width={width - pad.r - mid}
            height={height - pad.t - pad.b}
            className="half late"
          />
          <line x1={mid} x2={mid} y1={pad.t} y2={height - pad.b} className="halfRule" />
          {[0, 0.5, 1].map((tick) => (
            <line
              key={tick}
              x1={pad.l}
              x2={width - pad.r}
              y1={y(max * tick)}
              y2={y(max * tick)}
              className="gridLine"
            />
          ))}
          <motion.path
            d={area(spec.features)}
            className="tokenArea amber"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          />
          <motion.path
            d={area(plan.features)}
            className="tokenArea cyan"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          />
          <motion.path
            d={line(spec.features)}
            className="tokenLine amber"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1 }}
          />
          <motion.path
            d={line(plan.features)}
            className="tokenLine cyan"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1 }}
          />
        </svg>
        <div className="tokenX" aria-hidden>
          {plan.features.map((feature, index) => (
            <span key={feature.feature} style={{ left: `${(index / 11) * 100}%` }}>
              {feature.feature}
            </span>
          ))}
        </div>
        <div className="tokenHalves" aria-hidden>
          <span>features 1–6</span>
          <span>features 7–12</span>
        </div>
      </div>
      <div className="chartLegend">
        <span>
          <i className="cyan" /> {armLabel(plan.arm)}
        </span>
        <span>
          <i className="amber" /> {armLabel(spec.arm)}
        </span>
      </div>
      <div className="driftReadout">
        <p>
          <b>{armLabel(plan.arm)}</b> slope {ratio(planHead.cost_drift_slope)} tokens per feature.
          Second half minus first half: {ratio(planHead.cost_drift_late_minus_early)}.
        </p>
        <p>
          <b>{armLabel(spec.arm)}</b> slope {ratio(specHead.cost_drift_slope)} tokens per feature.
          Second half minus first half: {ratio(specHead.cost_drift_late_minus_early)}.
        </p>
      </div>
    </div>
  );
}

function Meter({
  label,
  value,
  max,
  display,
}: {
  label: string;
  value: number | null;
  max: number;
  display: string;
}) {
  const width = value == null || max <= 0 ? 0 : Math.max(value === 0 ? 0 : 4, (value / max) * 100);
  return (
    <div className="meter">
      <span>{label}</span>
      <div className="meterTrack">
        <i style={{ width: `${width}%` }} />
      </div>
      <b>{display}</b>
    </div>
  );
}

function OperatingCards() {
  const rows = COMPARE.map((arm) => headline(arm)).filter((row): row is KpiHeadline => !!row);
  const max = {
    regressions: Math.max(1, ...kpis.headline.map((row) => row.regressions ?? 0)),
    ignored: Math.max(1, ...kpis.headline.map((row) => row.ignored_true)),
    missing: Math.max(1, ...kpis.headline.map((row) => row.ignored_null)),
    po: Math.max(1, ...kpis.headline.map((row) => row.po_questions ?? 0)),
  };
  return (
    <div className="kpiBlock">
      <h3>{copy.KPIs['Operating title']}</h3>
      <p>{copy.KPIs['Operating line']}</p>
      <div className="kpiCards">
        {rows.map((row) => (
          <article className="kpiCard" key={row.arm}>
            <h4>{armLabel(row.arm)}</h4>
            <Meter
              label="Regressions"
              value={row.regressions}
              max={max.regressions}
              display={row.regressions == null ? '—' : String(row.regressions)}
            />
            <Meter
              label="Ignored docs"
              value={row.ignored_true}
              max={max.ignored}
              display={String(row.ignored_true)}
            />
            <Meter
              label="Missing docs"
              value={row.ignored_null}
              max={max.missing}
              display={String(row.ignored_null)}
            />
            <Meter
              label="PO questions"
              value={row.po_questions}
              max={max.po}
              display={row.po_questions == null ? '—' : String(row.po_questions)}
            />
          </article>
        ))}
      </div>
      <div className="armMeters">
        {kpis.headline.map((row) => (
          <div className="armMeter" key={row.arm}>
            <span>{armLabel(row.arm)}</span>
            <Meter
              label="PO"
              value={row.po_questions}
              max={max.po}
              display={row.po_questions == null ? '—' : String(row.po_questions)}
            />
          </div>
        ))}
      </div>
      <p className="fine">{kpis.unsupported.ignored_paths}</p>
    </div>
  );
}

function OneShotChart() {
  const cases = [...new Set(kpis.oneShot.map((row) => row.case))];
  return (
    <div className="kpiBlock">
      <h3>One-shot means</h3>
      <p>
        Same ratio on published one-shot runs. Each case uses its own scale. Runs with no passed
        test are left out of the mean.
      </p>
      {cases.map((name) => {
        const rows = kpis.oneShot.filter((row) => row.case === name);
        const max = Math.max(
          1,
          ...rows.map((row) => (row.tokensPerPassed == null ? 0 : Number(row.tokensPerPassed))),
        );
        return (
          <div className="oneShotChart" key={name}>
            <p className="chartLabel">{name}</p>
            {rows.map((row) => (
              <CostBar
                key={`${row.case}-${row.arm}`}
                label={armLabel(row.arm)}
                value={row.tokensPerPassed}
                max={max}
                tone={row.arm.endsWith('spec-kit') ? 'amber' : 'cyan'}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function BaselineCard() {
  const matched = kpis.delta.matched;
  return (
    <div className={`baselineCard ${matched ? 'matched' : 'drifted'}`}>
      <p className="chartLabel">Frozen baseline</p>
      <p className="baselineDate">{kpis.frozenOn}</p>
      <p className="baselineDelta">{matched ? 'delta = 0' : 'delta differs'}</p>
      <p>
        {matched
          ? `Published project-life chains match the baseline frozen on ${kpis.frozenOn}. Every displayed delta is 0.`
          : `Published chains differ from the baseline frozen on ${kpis.frozenOn}.`}
      </p>
    </div>
  );
}

/** Visual reading of the committed KPI report. */
export function Kpis() {
  const c = copy.KPIs;
  return (
    <section className="section" id="kpis">
      <SectionHead section={c} index="05" />
      <BaselineCard />
      <CostChart />
      <TokenChart />
      <OperatingCards />
      <OneShotChart />
    </section>
  );
}

/** Full tables and the commands that reproduce the committed report. */
export function KpiRaw() {
  const c = copy.KPIs;
  return (
    <section className="section" id="kpis-data">
      <SectionHead
        section={{ Label: c.Label, Title: c['Raw title'], Line: c['Raw line'] }}
        index="05"
      />
      <div className="kpiBlock">
        <h3>{c['Cost title']}</h3>
        <div className="kpiScroll">
          <table className="kpiTable">
            <thead>
              <tr>
                <th>Configuration</th>
                <th>Tokens</th>
                <th>Passed</th>
                <th>Chain / test</th>
                <th>Feature 12 / test</th>
              </tr>
            </thead>
            <tbody>
              {kpis.headline.map((row) => (
                <tr key={`${row.arm}-${row.rep}`}>
                  <th scope="row">{armLabel(row.arm)}</th>
                  <td>{fmt(row.tokens, 0)}</td>
                  <td>{row.passed}</td>
                  <td>{ratio(row.tokens_per_passed)}</td>
                  <td>{ratio(row.feature_12_tokens_per_passed)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="kpiBlock">
        <h3>{c['Operating title']}</h3>
        <div className="kpiScroll">
          <table className="kpiTable">
            <thead>
              <tr>
                <th>Configuration</th>
                <th>Regressions</th>
                <th>Ignored</th>
                <th>No doc</th>
                <th>PO questions</th>
                <th>Slope</th>
                <th>Late − early</th>
              </tr>
            </thead>
            <tbody>
              {kpis.headline.map((row) => (
                <tr key={`${row.arm}-${row.rep}`}>
                  <th scope="row">{armLabel(row.arm)}</th>
                  <td>{row.regressions ?? '—'}</td>
                  <td>{row.ignored_true}</td>
                  <td>{row.ignored_null}</td>
                  <td>{row.po_questions ?? '—'}</td>
                  <td>{ratio(row.cost_drift_slope)}</td>
                  <td>{ratio(row.cost_drift_late_minus_early)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="kpiBlock">
        <h3>Per feature</h3>
        {kpis.features.map((item) => (
          <details className="kpiFeatures" key={`${item.arm}-${item.rep}`}>
            <summary>
              {armLabel(item.arm)} · rep {item.rep}
            </summary>
            <div className="kpiScroll">
              <table className="kpiTable">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Tokens</th>
                    <th>Passed</th>
                    <th>Tokens / test</th>
                    <th>Regressions</th>
                    <th>Docs</th>
                    <th>PO</th>
                  </tr>
                </thead>
                <tbody>
                  {item.features.map((feature) => (
                    <tr key={feature.feature}>
                      <th scope="row">{feature.feature}</th>
                      <td>{fmt(feature.tokens, 0)}</td>
                      <td>{feature.passed}</td>
                      <td>{ratio(feature.tokensPerPassed)}</td>
                      <td>{feature.regressions ?? '—'}</td>
                      <td>{ignoredLabel(feature.ignored)}</td>
                      <td>{feature.poQuestions ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))}
      </div>
      <div className="kpiBlock">
        <h3>{c['Protocol title']}</h3>
        <p>{c['Protocol line']}</p>
        <p className="fine">Allowed parameters: {kpis.allowedParameters.join(', ')}.</p>
        <ol className="kpiCommands">
          {COMMANDS.map(([name, command], index) => (
            <li key={name}>
              <span className="kpiCommandName">{name}</span>
              <div>
                <p>{c.Commands[index]}</p>
                <code>{command}</code>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
