import { expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import generated from './generated/approaches.json';
import { App } from './App';
import { ApproachPage, type Approach } from './ApproachPages';

// Every link that opens github.com carries the GitHub mark before its text.
function githubAnchors(html: string) {
  return [...html.matchAll(/<a\b[^>]*href="https:\/\/github\.com[^"]*"[^>]*>([\s\S]*?)<\/a>/g)].map(
    (m) => m[1],
  );
}

it('puts the GitHub mark on every GitHub link of the home page and approach pages', () => {
  const pages = [
    renderToString(<App repoPublic runs={[]} />),
    ...(generated as Approach[]).map((a) => renderToString(<ApproachPage approach={a} />)),
  ];
  const anchors = pages.flatMap(githubAnchors);
  expect(anchors.length).toBeGreaterThan(10);
  for (const inner of anchors) expect(inner).toMatch(/^<svg class="ghMark"/);
});
