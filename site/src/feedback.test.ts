import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const FEEDBACK = 'https://havesome-feedback.havesomecode.io';
const TURNSTILE = 'https://challenges.cloudflare.com';
const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

describe('feedback widget', () => {
  it('loads widget.js for the havesome-sdd project', () => {
    expect(read('index.html')).toContain(`<script src="${FEEDBACK}/widget.js" data-project="havesome-sdd"`);
  });

  it('CSP allows only self, havesome-feedback and Turnstile as outside origins', () => {
    const csp: string = JSON.parse(read('vercel.json')).headers[0].headers.find((h: { key: string }) => h.key === 'Content-Security-Policy').value;
    const origins = new Set(csp.match(/https:\/\/[^\s;]+/g));
    expect([...origins].sort()).toEqual([TURNSTILE, FEEDBACK]);
    for (const d of ['script-src', 'frame-src']) expect(csp).toMatch(new RegExp(`${d} [^;]*${FEEDBACK}`));
  });
});
