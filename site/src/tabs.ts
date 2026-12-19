/** Hash targets that open a tab inside one of the two page blocks. */
export const HASH_TABS: Record<string, { block: 'methodology' | 'findings'; tab: string }> = {
  method: { block: 'methodology', tab: 'method' },
  protocols: { block: 'methodology', tab: 'protocols' },
  cases: { block: 'methodology', tab: 'cases' },
  autonomous: { block: 'methodology', tab: 'autonomous' },
  results: { block: 'findings', tab: 'results' },
  kpis: { block: 'findings', tab: 'kpis' },
  'kpis-data': { block: 'findings', tab: 'kpis-data' },
};

export function tabFromHash(hash: string) {
  return HASH_TABS[hash.replace(/^#/, '')] ?? null;
}
