import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { discoveryFiles } from './discovery';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Page metadata comes from content/copy.md through src/generated/data.json (written by scripts/build-data.mjs).
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-metadata',
      transformIndexHtml(html: string) {
        const data = JSON.parse(
          readFileSync(new URL('./src/generated/data.json', import.meta.url), 'utf8'),
        );
        const m = data.copy['Page metadata'];
        // While the repository is private, drop the sentences that promise reproduction material.
        const description = data.repoPublic
          ? m['Meta description']
          : m['Meta description'].replace(/\s*Reproduce it or share your results\.$/, '');
        const shareLine = data.repoPublic
          ? m['Share card line']
          : m['Share card line'].replace(/\s*Results and everything to reproduce them\.$/, '');
        const tags = [
          `<title>${escapeHtml(m['Title tag'])}</title>`,
          `<meta name="description" content="${escapeHtml(description)}">`,
          `<meta property="og:title" content="${escapeHtml(m['Share card title'])}">`,
          `<meta property="og:description" content="${escapeHtml(shareLine)}">`,
          `<meta property="og:type" content="website">`,
          `<link rel="canonical" href="https://havesome-sdd.vercel.app/">`,
          `<meta property="og:url" content="https://havesome-sdd.vercel.app/">`,
          `<meta property="og:image" content="https://havesome-sdd.vercel.app/og.png">`,
          `<meta property="og:image:width" content="1200">`,
          `<meta property="og:image:height" content="630">`,
          `<meta name="twitter:card" content="summary_large_image">`,
          `<meta name="twitter:image" content="https://havesome-sdd.vercel.app/og.png">`,
          `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'havesome-sdd', url: 'https://havesome-sdd.vercel.app/', description, publisher: { '@type': 'Organization', name: 'HaveSomeCode', url: 'https://www.havesomecode.io' }, author: { '@type': 'Person', name: 'Zacaria Chtatar', url: 'https://www.havesomecode.io' } }).replace(/</g, '\\u003c')}</script>`,
        ];
        return html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
      },
      generateBundle() {
        const data = JSON.parse(
          readFileSync(new URL('./src/generated/data.json', import.meta.url), 'utf8'),
        );
        const approaches = JSON.parse(
          readFileSync(new URL('./src/generated/approaches.json', import.meta.url), 'utf8'),
        );
        for (const [fileName, source] of Object.entries(discoveryFiles(data, approaches)))
          this.emitFile({ type: 'asset', fileName, source });
      },
    },
  ],
  test: { environment: 'node' },
});
