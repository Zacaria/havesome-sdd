// Groups run files (docs/results-format.md) into configurations and computes the means shown on the site.

export interface Visual {
  page: string;
  viewport: number;
  ssim: number;
  mockup: string;
  result: string;
  diff: string;
}

export interface Run {
  case: string;
  harness: string;
  approach: string;
  protocol: string;
  rep: number;
  feature?: number;
  features_total?: number;
  error?: string;
  tests?: { passed: number; total: number };
  steps?: { feature: number; passed: number | null; total: number | null }[];
  cost?: {
    input_tokens: number;
    output_tokens: number;
    cached_tokens?: number;
    duration_s: number;
    tool_calls?: number;
  };
  po_questions?: number;
  code?: {
    lint_errors: number;
    complexity_avg: number;
    duplication_pct: number;
    judge_score: number | null;
  };
  visual?: Visual[];
  security?: {
    advisories: number | null;
    fixed: number | null;
    false_positives: number | null;
  } | null;
}

const mean = (values: (number | null | undefined)[]): number | null => {
  const numbers = values.filter((x): x is number => typeof x === 'number' && Number.isFinite(x));
  return numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : null;
};

function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) map.set(key(item), [...(map.get(key(item)) ?? []), item]);
  return map;
}

export function aggregate(runs: Run[], selectedCase: string) {
  const matching = runs.filter((r) => r.case === selectedCase);
  const failed = matching.filter((r) => r.error);
  const good = matching.filter((r) => !r.error);

  const groups = [...groupBy(good, (r) => [r.harness, r.approach, r.protocol].join(' · '))]
    .map(([label, rs]) => ({
      label,
      harness: rs[0].harness,
      approach: rs[0].approach,
      protocol: rs[0].protocol,
      n: rs.length,
      quality: mean(
        rs.map((r) =>
          r.tests && r.tests.total > 0 ? (100 * r.tests.passed) / r.tests.total : null,
        ),
      ),
      passed: mean(rs.map((r) => r.tests?.passed)),
      total: mean(rs.map((r) => r.tests?.total)),
      tokens: mean(rs.map((r) => (r.cost ? r.cost.input_tokens + r.cost.output_tokens : null))),
      duration: mean(rs.map((r) => r.cost?.duration_s)),
      questions: mean(rs.map((r) => r.po_questions)),
      lint: mean(rs.map((r) => r.code?.lint_errors)),
      complexity: mean(rs.map((r) => r.code?.complexity_avg)),
      duplication: mean(rs.map((r) => r.code?.duplication_pct)),
      judge: mean(rs.map((r) => r.code?.judge_score)),
      fixed: mean(rs.map((r) => r.security?.fixed)),
      advisories: mean(rs.map((r) => r.security?.advisories)),
      falsePositives: mean(rs.map((r) => r.security?.false_positives)),
      securityRate: mean(
        rs.map((r) => {
          const { advisories, fixed } = r.security ?? {};
          return typeof advisories === 'number' && advisories > 0 && typeof fixed === 'number'
            ? (100 * fixed) / advisories
            : null;
        }),
      ),
      runs: rs,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const resumption = [...groupBy(groups, (g) => `${g.harness} · ${g.approach}`)]
    .map(([label, gs]) => {
      const one = gs.find((g) => g.protocol === 'one-shot')?.quality ?? null;
      const chain = gs.find((g) => g.protocol === 'chain')?.quality ?? null;
      return {
        label,
        harness: gs[0].harness,
        approach: gs[0].approach,
        one,
        chain,
        gap: one !== null && chain !== null ? chain - one : null,
      };
    })
    .filter((r) => r.chain !== null);

  return { groups, failed, resumption };
}

export type Group = ReturnType<typeof aggregate>['groups'][number];
