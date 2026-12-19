import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { PRIVATE_NOTE } from './site';
import type { Run } from './aggregate';

const html = (repoPublic: boolean, runs: Run[] = []) => renderToString(<App repoPublic={repoPublic} runs={runs} />).replaceAll('<!-- -->', '');

describe('REPO_PUBLIC flag', () => {
  it('private: no public claim, no GitHub link, the waiting sentence in both sections', () => {
    const page = html(false);
    expect(page).not.toContain('All material public');
    expect(page).not.toContain('github.com');
    expect(page.split(PRIVATE_NOTE)).toHaveLength(3);
    expect(page).not.toContain('Open the repository');
  });

  it('public: copywriter text and repository links', () => {
    const page = html(true);
    expect(page).toContain('All material public');
    expect(page).toContain('https://github.com/Zacaria/havesome-sdd');
    expect(page).toContain('havesome-sdd#share-your-results');
    expect(page).toContain('uv run sdd run --case toy');
    expect(page).not.toContain(PRIVATE_NOTE);
  });
});

describe('suggest section', () => {
  it('public: links both issue templates', () => {
    const page = html(true);
    expect(page).toContain('id="suggest"');
    expect(page).toContain('https://github.com/Zacaria/havesome-sdd/issues/new?template=propose-case.yml');
    expect(page).toContain('https://github.com/Zacaria/havesome-sdd/issues/new?template=propose-framework.yml');
  });

  it('private: points to the feedback button only', () => {
    const page = html(false);
    expect(page).toContain('id="suggest"');
    expect(page).toContain('round button at the bottom right');
    expect(page).not.toContain('issues/new');
  });
});

describe('protocols section', () => {
  it('shows two ticket relays and no cut or impact before the wall', () => {
    const page = html(false);
    const protocols = page.slice(page.indexOf('id="protocols"'), page.indexOf('id="cases"'));
    expect(protocols).toContain('ticket 2');
    expect(protocols).toContain('ticket 3');
    expect(protocols).not.toMatch(/\bcut\b|interrupt/i);
  });
});

describe('KPI section', () => {
  it('shows chain cost, feature-12 cost, operating figures, and the four commands', () => {
    const page = html(false);
    const section = page.slice(page.indexOf('id="kpis"'), page.indexOf('id="reproduce"'));
    expect(section).toContain('11,866.35');
    expect(section).toContain('803.52');
    expect(section).toContain('38,766.21');
    expect(section).toContain('2,866.79');
    expect(section).toContain('Every displayed delta is 0');
    expect(section).toContain('delta = 0');
    expect(section).toContain('uv run sdd kpis report');
    expect(section).toContain('uv run sdd kpis check');
    expect(section).toContain('uv run sdd kpis delta');
    expect(section).toContain('uv run sdd kpis freeze');
    expect(section).toContain('doc_lies is null');
    expect(section).toContain('class="tokenChart"');
    expect(section).toContain('>null<');
    expect(page).toContain('href="#kpis"');
  });
});

describe('page tabs', () => {
  it('groups methodology and findings into tab lists', () => {
    const page = html(false);
    expect(page).toContain('id="methodology"');
    expect(page).toContain('id="findings"');
    expect(page).toContain('role="tablist"');
    expect(page).toContain('role="tab"');
    expect(page).toContain('role="tabpanel"');
    expect(page).toContain('KPIs · Visuals');
    expect(page).toContain('KPIs · Raw data &amp; CLI');
    expect(page.indexOf('id="method"')).toBeLessThan(page.indexOf('id="protocols"'));
    expect(page.indexOf('id="protocols"')).toBeLessThan(page.indexOf('id="cases"'));
    expect(page.indexOf('id="results"')).toBeLessThan(page.indexOf('id="kpis"'));
  });
});

describe('results section', () => {
  it('shows Run control context and ticket progression without resumption', () => {
    const run = { case: 'project-life', harness: 'codex', approach: 'plan', protocol: 'chain', rep: 1, tests: { passed: 38, total: 51 }, steps: Array.from({ length: 12 }, (_, i) => ({ feature: i + 1, passed: i === 11 ? 38 : i, total: i === 11 ? 51 : 20 })) } as Run;
    const results = html(false, [run]).split('id="results"')[1];
    expect(results).toContain('run control');
    expect(results).toContain('Build Run control one ticket per session');
    expect(results).toContain('After each ticket');
    expect(results).toContain('title="Ticket 12: 38/51"');
    expect(results).toContain('38/51');
    expect(results).not.toContain('What survives a chain of sessions?');
  });

  it('opens with the case context under a sticky case bar', () => {
    const page = html(false);
    const results = page.slice(page.indexOf('id="results"'));
    expect(results.indexOf('class="caseBar"')).toBeLessThan(results.indexOf('class="caseContext"'));
    for (const label of ['Asked', 'Expected', 'Given to the agent']) expect(results).toContain(`<dt>${label}</dt>`);
    expect(results).toContain('51 hidden Playwright tests');
  });

  it('folds the exact need given to the agent under the case context, closed', () => {
    const results = html(false).slice(html(false).indexOf('id="results"'));
    expect(results.indexOf('class="caseContext"')).toBeLessThan(results.indexOf('<details class="caseNeed">'));
    expect(results).toContain('<summary>Read the need given to the agent</summary>');
    expect(results).toContain('Above all, they build a team of up to six Pokémon');
    expect(results).toContain('class="caseNeedEnv"');
  });

  it('without runs shows the in-progress state and no figures', () => {
    const page = html(false);
    expect(page).toContain('runs in progress');
    expect(page).not.toMatch(/n=\d/);
    expect(page.replace(/<[^>]+>/g, '')).not.toContain('What survives');
  });

  it('shows sled quality and the difference against the other protocol', () => {
    const base = { case: 'greenfield', harness: 'codex', approach: 'plan', rep: 1 };
    const page = html(false, [
      { ...base, protocol: 'one-shot', tests: { passed: 9, total: 10 } },
      { ...base, protocol: 'chain', tests: { passed: 7, total: 10 } },
    ]);
    expect(page).toContain('<b>9/10</b> n=1');
    expect(page).toContain('+2 vs chain');
    expect(page.replace(/<[^>]+>/g, '')).toContain('What survives a chain of sessions?');
    expect(page).toContain('aria-label="Protocol"');
    expect(page).toContain('SLED 01 · Plan mode × Codex');
  });

  it('hides unavailable protocol and judge results for one-shot only', () => {
    const run = { case: 'greenfield', harness: 'codex', approach: 'plan', protocol: 'one-shot', rep: 1, tests: { passed: 9, total: 10 }, code: { lint_errors: 1, complexity_avg: 2, duplication_pct: 2, judge_score: null } } as Run;
    const page = html(false, [run]);
    expect(page.replace(/<[^>]+>/g, '')).not.toContain('What survives');
    expect(page).not.toContain('aria-label="Protocol"');
    expect(page).not.toContain('LLM judge</');
    expect(page).toContain('duplication %');
  });

  it('shows the judge column when it has a score', () => {
    const run = { case: 'greenfield', harness: 'codex', approach: 'plan', protocol: 'one-shot', rep: 1, code: { lint_errors: 1, complexity_avg: 2, duplication_pct: 2, judge_score: 7 } } as Run;
    expect(html(false, [run])).toContain('LLM judge</');
  });

  it('with runs shows bars carrying quality next to cost', () => {
    const run = {
      case: 'greenfield', harness: 'codex', approach: 'plan', protocol: 'one-shot', rep: 1,
      tests: { passed: 9, total: 10 }, cost: { input_tokens: 1000, output_tokens: 500, duration_s: 600 }, po_questions: 4,
    } as Run;
    const page = html(false, [run]);
    expect(page).toContain('<b>9/10</b> n=1');
    expect(page).toMatch(/1\.5K · <span class="quality">tests 90%<\/span>/);
  });
});
