import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import data from './generated/data.json';

const section = (publicRepo: boolean) => {
  const page = renderToString(<App repoPublic={publicRepo} runs={[]} />);
  const id = page.indexOf('id="autonomous"');
  if (id < 0) return '';
  return page.slice(page.lastIndexOf('<section', id), page.indexOf('</section>', id) + 10);
};

describe('autonomous suite', () => {
  it('renders the cases, protocol and branch-aware public links', () => {
    const html = section(true);
    expect(html).toContain('id="autonomous"');
    for (const title of ['Four tickets on a live Cloudflare app', 'Per-profile figures in a dashboard API', 'A graph algorithm in a public library']) {
      expect(html.replace(/<[^>]+>|<!-- -->/g, '')).toContain(title);
    }
    expect(html.match(/not run yet/g)).toHaveLength(3);
    for (const label of ['--po none', '--reps 3', '+cache']) expect(html).toContain(`<code>${label}</code>`);
    const ref = (data as { gitRef?: string }).gitRef ?? 'main';
    for (const name of ['brownfield-meme-train', 'brownfield-pilotage', 'brownfield-rust']) expect(html).toContain(`https://github.com/Zacaria/havesome-sdd/tree/${ref}/cases/${name}`);
    expect(html).toContain(`https://github.com/Zacaria/havesome-sdd/blob/${ref}/docs/no-po.md`);
    expect(html).toContain('https://github.com/evenfurther/pathfinding');
    expect(html).toContain('<code>GET /metrics</code>');
  });

  it('keeps the suite and project names without GitHub links when private', () => {
    const html = section(false);
    expect(html).toContain('id="autonomous"');
    expect(html).not.toContain('github.com');
    expect(html).toContain('evenfurther/pathfinding');
  });

  it('starts all case details closed', () => {
    const html = section(true);
    const details = html.match(/<details\b[^>]*>/g) ?? [];
    expect(details).toHaveLength(3);
    for (const tag of details) expect(tag).not.toMatch(/\sopen(?:\s|=|>)/);
  });
});
