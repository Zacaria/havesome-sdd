import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Protocols } from './components/Protocols';
import { copy } from './site';

describe('protocols illustration', () => {
  it('renders three interrupted sessions, two cuts, and the correct captions', () => {
    const html = renderToStaticMarkup(<Protocols />);
    expect(html.match(/class="bar s[123] third"/g)).toHaveLength(3);
    expect(html.match(/class="cut c[12]"/g)).toHaveLength(2);
    const captions = copy.Protocols['Schema captions'] as string[];
    for (const caption of captions) expect(html).toContain(caption);
    expect(html).toContain(`<span class="gateDot">✓</span> ${captions[4]}`);
  });
});
