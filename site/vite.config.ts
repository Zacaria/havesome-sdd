import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Page metadata comes from content/copy.md through src/generated/data.json (written by scripts/build-data.mjs).
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-metadata',
      transformIndexHtml(html: string) {
        const data = JSON.parse(readFileSync(new URL('./src/generated/data.json', import.meta.url), 'utf8'));
        const m = data.copy['Page metadata'];
        // While the repository is private, drop the sentences that promise reproduction material.
        const description = data.repoPublic ? m['Meta description'] : m['Meta description'].replace(/\s*Reproduce it or share your results\.$/, '');
        const shareLine = data.repoPublic ? m['Share card line'] : m['Share card line'].replace(/\s*Results and everything to reproduce them\.$/, '');
        const tags = [
          `<title>${escape(m['Title tag'])}</title>`,
          `<meta name="description" content="${escape(description)}">`,
          `<meta property="og:title" content="${escape(m['Share card title'])}">`,
          `<meta property="og:description" content="${escape(shareLine)}">`,
          `<meta property="og:type" content="website">`,
          `<meta name="twitter:card" content="summary">`,
        ];
        return html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
      },
    },
  ],
  test: { environment: 'node' },
});
