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

describe('results section', () => {
  it('without runs shows the in-progress state and no figures', () => {
    const page = html(false);
    expect(page).toContain('runs in progress');
    expect(page).not.toMatch(/n=\d/);
  });

  it('with runs shows bars carrying quality next to cost', () => {
    const run = {
      case: 'greenfield', harness: 'codex', approach: 'plan', protocol: 'one-shot', rep: 1,
      tests: { passed: 9, total: 10 }, cost: { input_tokens: 1000, output_tokens: 500, duration_s: 600 }, po_questions: 4,
    } as Run;
    const page = html(false, [run]);
    expect(page).toContain('90% · 9/10 · n=1');
    expect(page).toMatch(/1\.5K · <span class="quality">tests 90%<\/span>/);
  });
});
