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
    .map(({ harness, approach, quality, n }) => ({ harness, approach, label: configName(harness, approach), quality, n }));
}
export type HeroConfig = ReturnType<typeof heroConfigs>[number];
