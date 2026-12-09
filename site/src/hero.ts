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

/** Ordered, bounded isotonic placement of label centers. Fits when total width and gaps fit. */
export function spreadLabels(ideal: number[], widths: number[], lo: number, hi: number, gap = 6): number[] {
  const order = ideal.map((x, i) => ({ x, i, w: widths[i] })).sort((a, b) => a.x - b.x || a.i - b.i);
  const offsets: number[] = [];
  order.forEach((v, j) => { offsets[j] = j ? offsets[j - 1] + (order[j - 1].w + v.w) / 2 + gap : v.w / 2; });
  const blocks: { start: number; end: number; sum: number; count: number }[] = [];
  order.forEach((v, j) => {
    blocks.push({ start: j, end: j, sum: v.x - offsets[j], count: 1 });
    while (blocks.length > 1) {
      const b = blocks[blocks.length - 1], a = blocks[blocks.length - 2];
      if (a.sum / a.count <= b.sum / b.count) break;
      blocks.splice(-2, 2, { start: a.start, end: b.end, sum: a.sum + b.sum, count: a.count + b.count });
    }
  });
  const out = Array<number>(ideal.length), maxBase = hi - (offsets.at(-1) ?? 0) - (order.at(-1)?.w ?? 0) / 2;
  for (const b of blocks) {
    const base = Math.max(lo, Math.min(maxBase, b.sum / b.count));
    for (let j = b.start; j <= b.end; j++) out[order[j].i] = base + offsets[j];
  }
  return out;
}
