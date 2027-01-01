const base = 'https://havesome-sdd.vercel.app';
const repo = 'https://github.com/Zacaria/havesome-sdd';
const names: Record<string, string> = {
  plan: 'Plan mode',
  'spec-kit': 'spec-kit',
  openspec: 'OpenSpec',
  superpowers: 'Superpowers',
  pstack: 'pstack',
};
const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function discoveryFiles(
  data: {
    copy: {
      Hero: { 'Line 1': string; 'Line 2': string };
      Measures: { Line: string; children: Record<string, { Title: string; Line: string }> };
      KPIs: { Line: string };
    };
  },
  approaches: { name: string }[],
) {
  const urls = [
    '/',
    '/approaches',
    ...approaches.map((a) => `/approaches/${encodeURIComponent(a.name)}`),
    '/legal',
    '/privacy',
  ].map((p) => base + p);
  const copy = data.copy;
  return {
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${xml(url)}</loc></url>`).join('\n')}\n</urlset>\n`,
    'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
    'llms.txt': `# havesome-sdd\n\n> ${copy.Hero['Line 1']} ${copy.Hero['Line 2']}\n\n## What it measures\n\n${copy.Measures.Line}\n\n${Object.values(
      copy.Measures.children as Record<string, { Title: string; Line: string }>,
    )
      .map((m) => `- ${m.Title} ${m.Line}`)
      .join(
        '\n',
      )}\n\n## Improvement KPIs\n\n${copy.KPIs.Line}\n\n- [KPIs](${base}/#kpis)\n\n## Approaches\n\n${approaches.map((a) => `- [${names[a.name] ?? a.name}](${base}/approaches/${encodeURIComponent(a.name)})`).join('\n')}\n\n## Key links\n\n- [Site](${base}/)\n- [GitHub repository](${repo})\n- [Results](${repo}/tree/main/results)\n- [Protocol](${repo}/blob/main/IDEA.md)\n- [Test your own framework](${repo}#test-your-own-sdd-framework)\n- [Legal notice](${base}/legal)\n- [Privacy](${base}/privacy)\n- [Contact](mailto:z@havesomecode.io)\n`,
  };
}
