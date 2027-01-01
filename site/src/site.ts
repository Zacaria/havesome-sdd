// Build-time data (copy.md + run files) and the small shared helpers the sections use.
import data from './generated/data.json';
import type { Run } from './aggregate';

export type Copy = { Label: string; Title: string; Line?: string };

export const copy: Omit<typeof data.copy, 'Cases' | 'Measures'> & {
  Cases: Omit<typeof data.copy.Cases, 'children'> & {
    children: Record<string, Record<string, string>>;
  };
  Measures: Omit<typeof data.copy.Measures, 'children'> & {
    children: Record<string, { Title: string; Line: string }>;
  };
} = data.copy;
export const runs = data.runs as Run[];
export const builtRepoPublic: boolean = data.repoPublic;
export const gitRef: string = data.gitRef ?? 'main';
/** Greenfield hidden tests by tag, counted from cases/greenfield/tests/e2e at build time. */
export const hiddenTests: { need: number; po: number; total: number } = data.hiddenTests;
/** The exact need each case gives the agent (cases/<case>/instruction.md), as HTML blocks; `env` marks the environment lines. */
export const needs: Record<string, { env: boolean; html: string }[]> = data.needs;
/** Cost, operating KPIs, frozen baseline and delta, read from kpis/ at build time. */
export const kpis = data.kpis as Kpis;

export type KpiHeadline = {
  arm: string;
  rep: number;
  tokens: number;
  passed: number;
  tokens_per_passed: string | null;
  feature_12_tokens_per_passed: string | null;
  regressions: number | null;
  ignored_true: number;
  ignored_null: number;
  po_questions: number | null;
  cost_drift_slope: string | null;
  cost_drift_late_minus_early: string | null;
};
export type Kpis = {
  frozenOn: string;
  rule: string;
  allowedParameters: string[];
  headline: KpiHeadline[];
  indicative: {
    note: string;
    arms: {
      arm: string;
      stated_tokens_per_passed: number;
      chain_tokens_per_passed: string;
      feature_12_tokens_per_passed: string;
      chain_minus_stated: string;
    }[];
  };
  unsupported: { doc_lies: string; ignored_paths: string };
  oneShot: { case: string; arm: string; runs: number; tokensPerPassed: string | null }[];
  features: {
    arm: string;
    rep: number;
    features: {
      feature: number;
      tokens: number;
      passed: number;
      tokensPerPassed: string | null;
      regressions: number | null;
      ignored: boolean | null;
      poQuestions: number | null;
    }[];
  }[];
  delta: { matched: boolean; arms: { arm: string; matched: boolean; changes: string[] }[] };
};

export const REPO_URL = 'https://github.com/Zacaria/havesome-sdd';
export const SHARE_URL = `${REPO_URL}#share-your-results`;
export const FORMAT_URL = `${REPO_URL}/blob/main/docs/results-format.md`;
export const CASE_ISSUE_URL = `${REPO_URL}/issues/new?template=propose-case.yml`;
export const FRAMEWORK_ISSUE_URL = `${REPO_URL}/issues/new?template=propose-framework.yml`;

/** Hero link row. GitHub targets only while the repository is public; site anchors otherwise (the primary button already opens #results). */
export function heroLinks(repoPublic: boolean): { label: string; href: string }[] {
  return repoPublic
    ? [
        { label: 'GitHub', href: REPO_URL },
        { label: 'Raw results', href: `${REPO_URL}/tree/main/results` },
        { label: 'Protocol', href: `${REPO_URL}/blob/main/IDEA.md` },
        { label: 'Test your own framework', href: `${REPO_URL}#test-your-own-sdd-framework` },
        { label: 'How each approach works', href: '/approaches' },
      ]
    : [
        { label: 'Protocol', href: '#method' },
        { label: 'Test your own framework', href: '#reproduce' },
        { label: 'How each approach works', href: '/approaches' },
      ];
}

/** Owner-provided sentence shown while the repository is private (REPO_PUBLIC unset). */
export const PRIVATE_NOTE = 'Cases, hidden tests and briefs go public when season 1 has run.';
const PUBLIC_CLAIM = 'All material public';

export function conditionsLine(repoPublic: boolean): string[] {
  const items = String(copy.Hero['Conditions line']).split(' · ');
  return repoPublic ? items : items.filter((item) => item !== PUBLIC_CLAIM);
}

/** Display order of approaches everywhere on the site; unknown approaches come after, by name. */
export const APPROACH_ORDER = [
  'plan',
  'spec-kit',
  'openspec',
  'superpowers',
  'pstack',
  'living-docs',
];

const APPROACH_COLORS: Record<string, string> = {
  plan: '#7CF4FF',
  'spec-kit': '#FFB347',
  openspec: '#FFF4E0',
  superpowers: '#B49CFF',
  pstack: '#7DFFA8',
};

export function approachColor(approach: string): string {
  if (APPROACH_COLORS[approach]) return APPROACH_COLORS[approach];
  let hue = 0;
  for (const c of approach) hue = (hue * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${hue} 65% 70%)`;
}

const NAMES: Record<string, string> = {
  plan: 'Plan mode',
  'spec-kit': 'spec-kit',
  openspec: 'OpenSpec',
  superpowers: 'Superpowers',
  pstack: 'pstack',
  'claude-code': 'Claude Code',
  codex: 'Codex',
};
export const displayName = (id: string) => NAMES[id] ?? id;

/** "Plan mode × Claude Code", with " · chain" when a protocol is given. Unknown ids are shown as they are. */
export function configName(harness: string, approach: string, protocol?: string): string {
  return `${displayName(approach)} × ${displayName(harness)}${protocol ? ` · ${protocol}` : ''}`;
}

export function fmt(n: number | null | undefined, digits = 1): string {
  if (n == null) return '—';
  return Number(n.toFixed(digits)).toLocaleString('en-US');
}

export function compact(n: number | null | undefined): string {
  if (n == null) return '—';
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(
    n,
  );
}
