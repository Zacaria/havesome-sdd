import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { defaultResultsDir, isPublishable, parseCopy, validateCopy } from '../scripts/build-data.mjs';
import { aggregate, type Run } from './aggregate';

describe('copy parser', () => {
  it('reads fields, lists and sub-blocks, and stops at the notes', () => {
    const c = parseCopy('## Hero\n**Title:** Hello\n**Steps (numbered):**\n1. First\n2. Second\n### Part\n**Line:** World\n## Notes for the site card\n**Title:** no');
    expect(c.Hero.Title).toBe('Hello');
    expect(c.Hero.Steps).toEqual(['First', 'Second']);
    expect(c.Hero.children.Part.Line).toBe('World');
    expect(c['Notes for the site card']).toBeUndefined();
  });

  it('accepts the real copy.md', () => {
    const copy = parseCopy(readFileSync(new URL('../content/copy.md', import.meta.url), 'utf8'));
    expect(() => validateCopy(copy)).not.toThrow();
    expect(copy.Method['Schema captions']).toHaveLength(5);
    expect(copy.Protocols['Schema captions']).toHaveLength(5);
  });

  it('never reads fixtures by default', () => {
    expect(defaultResultsDir).not.toContain('test-fixtures');
    expect(defaultResultsDir.endsWith('/results')).toBe(true);
  });
});

describe('publication eligibility', () => {
  it('rejects legacy single-cut interrupted runs and keeps two-cut runs', () => {
    expect(isPublishable({ protocol: 'interrupted', interruption: { after_tool_calls: 14, interrupted: true } })).toBe(false);
    expect(isPublishable({ protocol: 'interrupted', interruption: { cuts_after_tool_calls: [14, 28], session_tool_calls: [14, 14, 19], cuts_reached: 2 } })).toBe(true);
    expect(isPublishable({ protocol: 'one-shot' })).toBe(true);
  });
});

describe('aggregation', () => {
  const base = { case: 'greenfield', harness: 'codex', approach: 'plan', rep: 1 };
  const runs = [
    { ...base, protocol: 'one-shot', tests: { passed: 8, total: 10 }, cost: { input_tokens: 900, output_tokens: 100, duration_s: 60 } },
    { ...base, rep: 2, protocol: 'one-shot', tests: { passed: 6, total: 10 }, cost: { input_tokens: 1900, output_tokens: 100, duration_s: 120 } },
    { ...base, protocol: 'interrupted', tests: { passed: 5, total: 10 } },
    { ...base, rep: 3, protocol: 'one-shot', error: 'harness crashed' },
    { ...base, case: 'security', protocol: 'one-shot', tests: { passed: 1, total: 1 } },
  ] as Run[];

  it('averages per configuration and keeps failed runs apart', () => {
    const { groups, failed } = aggregate(runs, 'greenfield');
    const one = groups.find((g) => g.protocol === 'one-shot')!;
    expect(one.n).toBe(2);
    expect(one.quality).toBe(70);
    expect(one.tokens).toBe(1500);
    expect(failed).toHaveLength(1);
  });

  it('computes the resumption gap in points', () => {
    expect(aggregate(runs, 'greenfield').resumption[0].gap).toBe(-20);
  });

  it('aggregates advisory counts without treating missing metrics as zero', () => {
    const securityRuns = [
      { ...base, case: 'security', protocol: 'one-shot', security: { advisories: 4, fixed: 0, false_positives: 1 } },
      { ...base, case: 'security', rep: 2, protocol: 'one-shot', security: { advisories: 4, fixed: null, false_positives: null } },
    ] as Run[];
    const group = aggregate(securityRuns, 'security').groups[0];
    expect(group.advisories).toBe(4);
    expect(group.fixed).toBe(0);
    expect(group.falsePositives).toBe(1);
    expect(group.securityRate).toBe(0);
    const missing = aggregate([{ ...base, case: 'security', protocol: 'one-shot' }], 'security').groups[0];
    expect(missing.securityRate).toBeNull();
  });

  it('reads the synthetic security fixture using the verifier schema', () => {
    const fixture = JSON.parse(readFileSync(new URL('../test-fixtures/results/security/codex__plan/one-shot/rep-1.json', import.meta.url), 'utf8')) as Run;
    const group = aggregate([fixture], 'security').groups[0];
    expect(group.advisories).toBe(9);
    expect(group.fixed).toBe(6);
    expect(group.falsePositives).toBe(1);
    expect(group.securityRate).toBeCloseTo(100 * 6 / 9);
  });

  it('returns nothing for a case without runs', () => {
    expect(aggregate(runs, 'brownfield').groups).toHaveLength(0);
  });
});
