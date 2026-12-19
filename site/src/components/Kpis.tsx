import { configName, copy, fmt, kpis } from '../site';
import { SectionHead } from './common';

const COMMANDS = [
  ['report', 'uv run sdd kpis report'],
  ['check', 'uv run sdd kpis check'],
  ['delta', 'uv run sdd kpis delta --candidate ../results/project-life/claude-code__plan/chain/rep-1'],
  ['freeze', 'uv run sdd kpis freeze --date YYYY-MM-DD'],
] as const;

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

/** Published cost and operating KPIs, the frozen baseline, and the commands that reproduce them. */
export function Kpis() {
  const c = copy.KPIs;
  const deltaLine = kpis.delta.matched
    ? `Published project-life chains match the baseline frozen on ${kpis.frozenOn}. Every displayed delta is 0.`
    : `Published chains differ from the baseline frozen on ${kpis.frozenOn}: ${kpis.delta.arms.filter((arm) => !arm.matched).map((arm) => `${armLabel(arm.arm)} (${arm.changes.join(', ')})`).join('; ')}.`;
  return (
    <section className="section" id="kpis">
      <SectionHead section={c} index="05" />
      <div className="kpiBlock">
        <h3>{c['Cost title']}</h3>
        <p>{c['Cost line']}</p>
        <div className="kpiScroll">
          <table className="kpiTable">
            <thead>
              <tr>
                <th>Arm</th>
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
        <ul className="kpiNotes">
          {kpis.indicative.arms.map((row) => (
            <li key={row.arm}>
              {armLabel(row.arm)}: chain {ratio(row.chain_tokens_per_passed)} against the earlier approximation {fmt(row.stated_tokens_per_passed, 0)} ({ratio(row.chain_minus_stated)}). Feature 12 alone is {ratio(row.feature_12_tokens_per_passed)}.
            </li>
          ))}
        </ul>
      </div>
      <div className="kpiBlock">
        <h3>{c['Operating title']}</h3>
        <p>{c['Operating line']}</p>
        <div className="kpiScroll">
          <table className="kpiTable">
            <thead>
              <tr>
                <th>Arm</th>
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
        <p className="fine">{kpis.unsupported.doc_lies}</p>
        <p className="fine">{kpis.unsupported.ignored_paths}</p>
      </div>
      <div className="kpiBlock">
        <h3>Per feature</h3>
        <p>Tokens divided by hidden tests still passing after each ticket.</p>
        {kpis.features.map((chain) => (
          <details className="kpiFeatures" key={`${chain.arm}-${chain.rep}`}>
            <summary>{armLabel(chain.arm)} · rep {chain.rep}</summary>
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
                  {chain.features.map((feature) => (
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
        <h3>One-shot means</h3>
        <p>Same ratio on published one-shot runs. Runs with no passed test are left out of the mean.</p>
        <div className="kpiScroll">
          <table className="kpiTable">
            <thead>
              <tr>
                <th>Case</th>
                <th>Arm</th>
                <th>Runs</th>
                <th>Mean / test</th>
              </tr>
            </thead>
            <tbody>
              {kpis.oneShot.map((row) => (
                <tr key={`${row.case}-${row.arm}`}>
                  <th scope="row">{row.case}</th>
                  <td>{armLabel(row.arm)}</td>
                  <td>{row.runs}</td>
                  <td>{ratio(row.tokensPerPassed)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="kpiBlock">
        <h3>{c['Protocol title']}</h3>
        <p>{c['Protocol line']}</p>
        <p className="kpiDelta">{deltaLine}</p>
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
