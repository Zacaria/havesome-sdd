import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { heroConfigs } from './hero';
import type { Run } from './aggregate';

const run = (harness: string, approach: string, passed: number, extra: Partial<Run> = {}): Run => ({ case: 'greenfield', harness, approach, protocol: 'one-shot', rep: 1, tests: { passed, total: 10 }, ...extra });
const fixture = [run('codex', 'openspec', 2), run('claude-code', 'spec-kit', 4), run('claude-code', 'plan', 6), run('claude-code', 'plan', 8, { rep: 2 }), run('codex', 'plan', 3), run('claude-code', 'openspec', 5), run('codex', 'spec-kit', 1), run('claude-code', 'plan', 0, { case: 'brownfield' }), run('claude-code', 'plan', 0, { protocol: 'handoff' })];

describe('hero results', () => {
  it('orders one-shot greenfield configurations and computes mean quality', () => {
    expect(heroConfigs(fixture)).toEqual([
      { harness: 'claude-code', approach: 'plan', label: 'Plan mode × Claude Code', quality: 70, n: 2 },
      { harness: 'claude-code', approach: 'spec-kit', label: 'spec-kit × Claude Code', quality: 40, n: 1 },
      { harness: 'claude-code', approach: 'openspec', label: 'OpenSpec × Claude Code', quality: 50, n: 1 },
      { harness: 'codex', approach: 'plan', label: 'Plan mode × Codex', quality: 30, n: 1 },
      { harness: 'codex', approach: 'spec-kit', label: 'spec-kit × Codex', quality: 10, n: 1 },
      { harness: 'codex', approach: 'openspec', label: 'OpenSpec × Codex', quality: 20, n: 1 },
    ]);
  });
  it('server renders a pending score panel and no telemetry', () => {
    const page = renderToString(<App runs={fixture} />);
    const hero = page.slice(page.indexOf('id="top"'), page.indexOf('id="method"'));
    expect(hero).toContain('Hidden tests passed · greenfield · one-shot');
    expect(hero).toContain('Claude Code');
    expect(hero).toContain('Plan mode');
    expect(hero).toContain('—');
    expect(hero).not.toContain('deceleration');
    expect(renderToString(<App runs={[]} />)).not.toContain('Hidden tests passed · greenfield · one-shot');
  });
});
