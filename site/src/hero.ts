import { aggregate, type Run } from './aggregate';
import { APPROACH_ORDER as approachOrder, configName } from './site';

const harnessOrder = ['claude-code', 'codex'];
const compare = (a: string, b: string, order: string[]) => {
  const ai = order.indexOf(a),
    bi = order.indexOf(b);
  return (ai < 0 ? order.length : ai) - (bi < 0 ? order.length : bi) || a.localeCompare(b);
};

export function heroConfigs(runs: Run[]) {
  return aggregate(runs, 'greenfield')
    .groups.filter(
      (g): g is typeof g & { quality: number } => g.protocol === 'one-shot' && g.quality !== null,
    )
    .sort(
      (a, b) =>
        compare(a.harness, b.harness, harnessOrder) ||
        compare(a.approach, b.approach, approachOrder),
    )
    .map(({ harness, approach, quality, tokens, n }) => ({
      harness,
      approach,
      label: configName(harness, approach),
      quality,
      tokens,
      n,
    }));
}
export type HeroConfig = ReturnType<typeof heroConfigs>[number];

/**
 * Where each configuration's sphere lands, relative to the flag.
 * miss: 0 = on the flag (all hidden tests passed), 1 = edge of the field (none passed).
 * side: 1 lands long (more tokens than the median configuration), -1 lands short (median or fewer, or unknown).
 */
export function landings(configs: HeroConfig[]) {
  const known = configs
    .map((c) => c.tokens)
    .filter((t): t is number => t !== null)
    .sort((a, b) => a - b);
  const mid = known.length / 2;
  const median = !known.length
    ? 0
    : known.length % 2
      ? known[Math.floor(mid)]
      : (known[mid - 1] + known[mid]) / 2;
  return configs.map((c) => ({
    miss: Math.max(0, Math.min(1, (100 - c.quality) / 100)),
    side: c.tokens !== null && c.tokens > median ? 1 : -1,
  }));
}

/**
 * Row of each label: all on one row when they fit side by side, otherwise alternating
 * between two rows in landing order (null when even two rows do not fit).
 */
export function labelRows(
  ideal: number[],
  widths: number[],
  lo: number,
  hi: number,
  gap = 6,
): number[] | null {
  const fits = (row: number[]) =>
    row.reduce((sum, i) => sum + widths[i], 0) + Math.max(0, row.length - 1) * gap <= hi - lo;
  const all = ideal.map((_, i) => i);
  if (fits(all)) return all.map(() => 0);
  const rows = Array<number>(ideal.length);
  [...all]
    .sort((a, b) => ideal[a] - ideal[b] || a - b)
    .forEach((i, j) => {
      rows[i] = j % 2;
    });
  return [0, 1].every((row) => fits(all.filter((i) => rows[i] === row))) ? rows : null;
}

/** Centers of labels spread row by row with spreadLabels. */
export function placeLabels(
  ideal: number[],
  widths: number[],
  rows: number[],
  lo: number,
  hi: number,
  gap = 6,
): number[] {
  const out = Array<number>(ideal.length);
  for (const row of new Set(rows)) {
    const members = rows.map((r, i) => (r === row ? i : -1)).filter((i) => i >= 0);
    const centers = spreadLabels(
      members.map((i) => ideal[i]),
      members.map((i) => widths[i]),
      lo,
      hi,
      gap,
    );
    members.forEach((i, j) => {
      out[i] = centers[j];
    });
  }
  return out;
}

/** Ordered, bounded isotonic placement of label centers. Fits when total width and gaps fit. */
export function spreadLabels(
  ideal: number[],
  widths: number[],
  lo: number,
  hi: number,
  gap = 6,
): number[] {
  const order = ideal
    .map((x, i) => ({ x, i, w: widths[i] }))
    .sort((a, b) => a.x - b.x || a.i - b.i);
  const offsets: number[] = [];
  order.forEach((v, j) => {
    offsets[j] = j ? offsets[j - 1] + (order[j - 1].w + v.w) / 2 + gap : v.w / 2;
  });
  const blocks: { start: number; end: number; sum: number; count: number }[] = [];
  order.forEach((v, j) => {
    blocks.push({ start: j, end: j, sum: v.x - offsets[j], count: 1 });
    while (blocks.length > 1) {
      const b = blocks[blocks.length - 1],
        a = blocks[blocks.length - 2];
      if (a.sum / a.count <= b.sum / b.count) break;
      blocks.splice(-2, 2, {
        start: a.start,
        end: b.end,
        sum: a.sum + b.sum,
        count: a.count + b.count,
      });
    }
  });
  const out = Array<number>(ideal.length),
    maxBase = hi - (offsets.at(-1) ?? 0) - (order.at(-1)?.w ?? 0) / 2;
  for (const b of blocks) {
    const base = Math.max(lo, Math.min(maxBase, b.sum / b.count));
    for (let j = b.start; j <= b.end; j++) out[order[j].i] = base + offsets[j];
  }
  return out;
}
