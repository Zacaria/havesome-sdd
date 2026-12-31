import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const FEEDBACK = 'https://havesome-feedback.havesomecode.io';
const TURNSTILE = 'https://challenges.cloudflare.com';
const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

describe('feedback widget', () => {
  it('loads widget.js for the havesome-sdd project', () => {
    expect(read('index.html')).toContain(
      `<script src="${FEEDBACK}/widget.js" data-project="havesome-sdd"`,
    );
  });

  it('CSP allows the widget, Turnstile and Cloudflare analytics origins', () => {
    const csp: string = JSON.parse(read('vercel.json')).headers[0].headers.find(
      (h: { key: string }) => h.key === 'Content-Security-Policy',
    ).value;
    const origins = new Set(csp.match(/https:\/\/[^\s;]+/g));
    expect([...origins].sort()).toEqual([
      TURNSTILE,
      'https://cloudflareinsights.com',
      FEEDBACK,
      'https://static.cloudflareinsights.com',
    ]);
    for (const d of ['script-src', 'frame-src'])
      expect(
        csp
          .split('; ')
          .find((p) => p.startsWith(`${d} `))
          ?.split(' '),
      ).toContain(FEEDBACK);
  });
});
