import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import generated from './generated/approaches.json';
import { ApproachPage, ComparePage, type Approach } from './ApproachPages';
import { App } from './App';
// @ts-expect-error build script is plain JavaScript
import { parseLine, expandBraces, skillNames, commandWrites } from '../scripts/build-approaches.mjs';

it('extracts shell writes without interpreting inline code or heredoc bodies as redirects', () => {
  expect(commandWrites(`/bin/bash -lc "cat > public/app.js <<'EOF'\nif (a > b) {}\nEOF"`)).toEqual(['public/app.js']);
  expect(commandWrites(`node -e 'if (a > b) console.log("bad.txt")'`)).toEqual([]);
  expect(commandWrites("cat > src/app.js <<'EOF'\nif (x > 1) {}\nEOF")).toEqual(['src/app.js']);
  expect(commandWrites("python3 - <<'PY'\nfrom pathlib import Path\nPath('public/a.css').write_text('x')\nPY")).toEqual(['public/a.css']);
  expect(commandWrites('echo ok > .gitignore; tee -a package.json; mkdir -p src/dir')).toEqual(['.gitignore', 'package.json']);
});

const approaches = generated as Approach[];
const get = (name:string) => approaches.find(a=>a.name===name)!;
describe('real approach data',()=>{
  it('repairs invalid scrubber escapes and expands shell braces',()=>{
    expect(parseLine('{"path":"foo\\<token>"}')).toEqual({path:'foo<token>'});
    expect(parseLine('{bad')).toBeNull();
    expect(expandBraces('openspec{,-propose,-apply-change}')).toEqual(['openspec','openspec-propose','openspec-apply-change']);
    expect(skillNames('cat /app/.agents/skills/openspec{,-propose,-apply-change}/SKILL.md')).toEqual(['openspec','openspec-propose','openspec-apply-change']);
  });
  it('records skill calls in order',()=>{
    expect(get('spec-kit').harnesses['claude-code'].reps.find(r=>r.rep===1)?.skillsCalled).toEqual(['speckit-specify','speckit-clarify','speckit-plan','speckit-tasks','speckit-implement']);
    expect(get('openspec').harnesses.codex.reps.find(r=>r.rep===1)?.skillsCalled).toContain('openspec-propose');
    for (const h of Object.values(get('plan').harnesses)) for(const r of h.reps) expect(r.skillsCalled).toEqual([]);
  });
  it('preserves context endpoints and document writes',()=>{
    for(const a of approaches) for(const h of Object.values(a.harnesses)) for(const r of h.reps) {expect(r.curve.length).toBeGreaterThan(0); expect(r.curve[0]).toBe(r.startContext); expect(r.curve.length).toBeLessThanOrEqual(160);}
    expect(get('spec-kit').harnesses['claude-code'].files.some(f=>f.doc && /^specs\/.*spec\.md$/.test(f.path))).toBe(true);
  });
  it('renders the detail, comparison and home links',()=>{
    const spec=get('spec-kit'); const page=renderToString(<ApproachPage approach={spec}/>);
    expect(page).toContain('Installed by setup'); expect(page).toContain('PO ·'); expect(page).toContain(spec.prompt);
    for(const name of spec.setupByHarness['claude-code']?.skills.map(s=>s.name) ?? spec.harnesses['claude-code'].loadedSkills) expect(page).toContain(name);
    const compare=renderToString(<ComparePage approaches={approaches}/>); const home=renderToString(<App/>);
    for(const a of approaches) {expect(compare).toContain(`/approaches/${a.name}`);expect(home).toContain(`/approaches/${a.name}`);}
    expect(home).toContain('href="/approaches"');
  });
});

it('never ships the benchmark canary', () => {
  expect(JSON.stringify(generated)).not.toMatch(/canary|568e915f-c590-459a-bfef-0627d7a8f3c0/i);
});
