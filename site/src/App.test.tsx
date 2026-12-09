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
    expect(page).toContain('issues/new?template=share-results.md');
    expect(page).not.toContain(PRIVATE_NOTE);
  });
});

describe('protocols section', () => {
  it('shows two handoff relays and no cut or impact before the wall', () => {
    const page = html(false);
    const protocols = page.slice(page.indexOf('id="protocols"'), page.indexOf('id="cases"'));
    expect(protocols).toContain('handoff 1');
    expect(protocols).toContain('handoff 2');
    expect(protocols).not.toMatch(/\bcut\b|interrupt/i);
  });
});

describe('results section', () => {
  it('without runs shows the in-progress state and no figures', () => {
    const page = html(false);
    expect(page).toContain('runs in progress');
    expect(page).not.toMatch(/n=\d/);
  });

  it('shows sled quality and the difference against the other protocol', () => {
    const base = { case: 'greenfield', harness: 'codex', approach: 'plan', rep: 1 };
    const page = html(false, [
      { ...base, protocol: 'one-shot', tests: { passed: 9, total: 10 } },
      { ...base, protocol: 'handoff', tests: { passed: 7, total: 10 } },
    ]);
    expect(page).toContain('<b>9/10</b> n=1');
    expect(page).toContain('+2 vs handoff');
    expect(page).toContain('SLED 01 · Plan mode × Codex');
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
