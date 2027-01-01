import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { heroConfigs, labelRows, landings, placeLabels, spreadLabels } from './hero';
import type { Run } from './aggregate';

const run = (harness: string, approach: string, passed: number, extra: Partial<Run> = {}): Run => ({
  case: 'greenfield',
  harness,
  approach,
  protocol: 'one-shot',
  rep: 1,
  tests: { passed, total: 10 },
  ...extra,
});
const fixture = [
  run('codex', 'openspec', 2),
  run('claude-code', 'spec-kit', 4),
  run('claude-code', 'plan', 6),
  run('claude-code', 'plan', 8, { rep: 2 }),
  run('codex', 'plan', 3),
  run('claude-code', 'openspec', 5),
  run('codex', 'spec-kit', 1),
  run('claude-code', 'plan', 0, { case: 'brownfield' }),
  run('claude-code', 'plan', 0, { protocol: 'chain' }),
];

describe('hero results', () => {
  it('orders one-shot greenfield configurations and computes mean quality', () => {
    expect(heroConfigs(fixture)).toEqual([
      {
        harness: 'claude-code',
        approach: 'plan',
        label: 'Plan mode × Claude Code',
        quality: 70,
        tokens: null,
        n: 2,
      },
      {
        harness: 'claude-code',
        approach: 'spec-kit',
        label: 'spec-kit × Claude Code',
        quality: 40,
        tokens: null,
        n: 1,
      },
      {
        harness: 'claude-code',
        approach: 'openspec',
        label: 'OpenSpec × Claude Code',
        quality: 50,
        tokens: null,
        n: 1,
      },
      {
        harness: 'codex',
        approach: 'plan',
        label: 'Plan mode × Codex',
        quality: 30,
        tokens: null,
        n: 1,
      },
      {
        harness: 'codex',
        approach: 'spec-kit',
        label: 'spec-kit × Codex',
        quality: 10,
        tokens: null,
        n: 1,
      },
      {
        harness: 'codex',
        approach: 'openspec',
        label: 'OpenSpec × Codex',
        quality: 20,
        tokens: null,
        n: 1,
      },
    ]);
  });
  it('places Superpowers after OpenSpec for each harness, under its display name', () => {
    const configs = heroConfigs([
      run('codex', 'superpowers', 2),
      run('claude-code', 'superpowers', 4),
      run('claude-code', 'openspec', 5),
      run('codex', 'plan', 3),
    ]);
    expect(configs.map((c) => c.label)).toEqual([
      'OpenSpec × Claude Code',
      'Superpowers × Claude Code',
      'Plan mode × Codex',
      'Superpowers × Codex',
    ]);
  });
  it('lands each sphere at 100 − quality from the flag, short below the token median and long above', () => {
    const cost = (tokens: number) => ({
      cost: { input_tokens: tokens, output_tokens: 0, duration_s: 1 },
    });
    const configs = heroConfigs([
      run('claude-code', 'plan', 6, cost(300)),
      run('claude-code', 'openspec', 10, cost(100)),
      run('codex', 'plan', 3, cost(200)),
      run('codex', 'openspec', 0),
    ]);
    expect(landings(configs)).toEqual([
      { miss: 0.4, side: 1 },
      { miss: 0, side: -1 },
      { miss: 0.7, side: -1 },
      { miss: 1, side: -1 },
    ]);
  });
  it('spreads labels without overlap while retaining order and clamping', () => {
    expect(spreadLabels([20, 80], [10, 10], 0, 100)).toEqual([20, 80]);
    const near = spreadLabels([51, 49, 50], [10, 10, 10], 0, 100, 2);
    expect(near).toEqual([62, 38, 50]);
    expect(spreadLabels([0, 1], [10, 10], 0, 100, 2)).toEqual([5, 17]);
    expect(spreadLabels([99, 100], [10, 10], 0, 100, 2)).toEqual([83, 95]);
  });
  it('alternates labels on two rows, inside the field, when one row overflows', () => {
    // Eight 24-px plates on a 216-px phone field: one row needs 234 px.
    const ideal = [10, 30, 50, 150, 160, 170, 180, 190],
      widths = ideal.map(() => 24);
    expect(labelRows(ideal.slice(0, 3), widths.slice(0, 3), 0, 216)).toEqual([0, 0, 0]);
    const rows = labelRows(ideal, widths, 0, 216) as number[];
    expect(rows).toEqual([0, 1, 0, 1, 0, 1, 0, 1]);
    const centers = placeLabels(ideal, widths, rows, 0, 216);
    for (const row of [0, 1]) {
      const mine = centers.filter((_, i) => rows[i] === row).sort((a, b) => a - b);
      mine.forEach((c, k) => {
        expect(c - 12).toBeGreaterThanOrEqual(0);
        expect(c + 12).toBeLessThanOrEqual(216);
        if (k) expect(c - mine[k - 1]).toBeGreaterThanOrEqual(24);
      });
    }
    expect(
      labelRows(
        ideal,
        ideal.map(() => 60),
        0,
        216,
      ),
    ).toBeNull();
  });
  it('server renders the stage and accessible scores without telemetry', () => {
    const page = renderToString(<App runs={fixture} />);
    const hero = page.slice(page.indexOf('id="top"'), page.indexOf('id="method"'));
    expect(hero).toContain('Season 1 · greenfield · one-shot');
    expect(
      hero.slice(
        hero.indexOf('class="heroHud"'),
        hero.indexOf('</div>', hero.indexOf('class="heroHud"')),
      ),
    ).not.toContain('mean of');
    expect(hero).toContain('Plan mode × Claude Code: 70 %');
    for (const text of ['frame 0000', 'fps', 'heroScores', 'deceleration'])
      expect(hero).not.toContain(text);
    const empty = renderToString(<App runs={[]} />);
    expect(empty).not.toContain('heroStage');
    expect(empty).not.toContain('srOnly');
  });
  it('explains the score in a closed fold under the panel, with the hidden test counts', () => {
    const page = renderToString(<App runs={fixture} />).replaceAll('<!-- -->', '');
    const hero = page.slice(page.indexOf('id="top"'), page.indexOf('id="method"'));
    expect(hero).toContain('<details class="heroExplain"><summary>What does 70 % mean?</summary>');
    expect(hero).not.toContain('<details class="heroExplain" open');
    expect(hero).toContain('not unit tests written by the agent');
    expect(hero).toMatch(
      /<p class="heroScoreLine">Score = share of the \d+ hidden Playwright acceptance tests the finished app passes, run by Harbor once the agent stops\.<\/p><details class="heroExplain">/,
    );
    expect(hero).toMatch(
      /\d+ tests pass with the need alone; \d+ need a rule only the Product Owner knows/,
    );
  });
  it('links to the material: site anchors while private, GitHub once public', () => {
    const links = (repoPublic: boolean) => {
      const page = renderToString(<App runs={fixture} repoPublic={repoPublic} />);
      const nav = page.slice(
        page.indexOf('class="heroLinks"'),
        page.indexOf('</nav>', page.indexOf('class="heroLinks"')),
      );
      return [...nav.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    };
    expect(links(false)).toEqual(['#method', '#reproduce', '/approaches']);
    expect(links(true)).toEqual([
      'https://github.com/Zacaria/havesome-sdd',
      'https://github.com/Zacaria/havesome-sdd/tree/main/results',
      'https://github.com/Zacaria/havesome-sdd/blob/main/IDEA.md',
      'https://github.com/Zacaria/havesome-sdd#test-your-own-sdd-framework',
      '/approaches',
    ]);
  });
});
