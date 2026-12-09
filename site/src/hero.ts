import { aggregate, type Run } from './aggregate';
import { configName } from './site';

const harnessOrder = ['claude-code', 'codex'];
const approachOrder = ['plan', 'spec-kit', 'openspec'];
const compare = (a: string, b: string, order: string[]) => {
  const ai = order.indexOf(a), bi = order.indexOf(b);
  return (ai < 0 ? order.length : ai) - (bi < 0 ? order.length : bi) || a.localeCompare(b);
};

export function heroConfigs(runs: Run[]) {
  return aggregate(runs, 'greenfield').groups
    .filter((g): g is typeof g & { quality: number } => g.protocol === 'one-shot' && g.quality !== null)
    .sort((a, b) => compare(a.harness, b.harness, harnessOrder) || compare(a.approach, b.approach, approachOrder))
    .map(({ harness, approach, quality, tokens, n }) => ({ harness, approach, label: configName(harness, approach), quality, tokens, n }));
}
export type HeroConfig = ReturnType<typeof heroConfigs>[number];

/**
 * Where each configuration's sphere lands, relative to the flag.
 * miss: 0 = on the flag (all hidden tests passed), 1 = edge of the field (none passed).
 * side: 1 lands long (more tokens than the median configuration), -1 lands short (median or fewer, or unknown).
 */
export function landings(configs: HeroConfig[]) {
  const known = configs.map((c) => c.tokens).filter((t): t is number => t !== null).sort((a, b) => a - b);
  const mid = known.length / 2;
  const median = !known.length ? 0 : known.length % 2 ? known[Math.floor(mid)] : (known[mid - 1] + known[mid]) / 2;
  return configs.map((c) => ({ miss: Math.max(0, Math.min(1, (100 - c.quality) / 100)), side: c.tokens !== null && c.tokens > median ? 1 : -1 }));
}

/** Puts each label on the lowest row where it overlaps no label already placed (in landing order). */
export function labelRows(spans: { left: number; right: number }[], gap = 4): number[] {
  const rows: { left: number; right: number }[][] = [];
  return spans.map((s) => {
    let row = rows.findIndex((placed) => placed.every((p) => s.right + gap <= p.left || s.left >= p.right + gap));
    if (row < 0) row = rows.push([]) - 1;
    rows[row].push(s);
    return row;
  });
}
