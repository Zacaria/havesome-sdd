import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { Run } from './aggregate';
import { builtRepoPublic, copy, runs as builtRuns } from './site';
import { tabFromHash } from './tabs';
import { Hero } from './components/Hero';
import { Method } from './components/Method';
import { Protocols } from './components/Protocols';
import { Cases } from './components/Cases';
import { Autonomous } from './components/Autonomous';
import { Results } from './components/Results';
import { KpiRaw, Kpis } from './components/Kpis';
import { Footer, Reproduce, Share, Suggest } from './components/Reproduce';
import { ApproachLinks } from './components/ApproachLinks';
import { Tabs } from './components/Tabs';

const NAV = [
  ['Method', '#method'],
  ['Protocols', '#protocols'],
  ['Cases', '#cases'],
  ['Autonomous', '#autonomous'],
  ['Results', '#results'],
  ['KPIs', '#kpis'],
  ['Approaches', '/approaches'],
];

const HASH_FOR_TAB: Record<string, string> = {
  method: 'method',
  protocols: 'protocols',
  cases: 'cases',
  autonomous: 'autonomous',
  results: 'results',
  kpis: 'kpis',
  'kpis-data': 'kpis-data',
};

export function App({ repoPublic = builtRepoPublic, runs = builtRuns }: { repoPublic?: boolean; runs?: Run[] }) {
  const [methodTab, setMethodTab] = useState('method');
  const [findingTab, setFindingTab] = useState('results');
  const tabs = copy.Tabs;

  useEffect(() => {
    const scrollToHash = () => {
      const target = tabFromHash(location.hash);
      const node = document.getElementById(target ? target.block : location.hash.slice(1));
      node?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const apply = () => {
      const target = tabFromHash(location.hash);
      if (target?.block === 'methodology') setMethodTab(target.tab);
      if (target?.block === 'findings') setFindingTab(target.tab);
      // The browser may scroll to the inner section id after this paint. Land on the block instead.
      requestAnimationFrame(() => requestAnimationFrame(scrollToHash));
      window.setTimeout(scrollToHash, 80);
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, []);

  const choose = (group: 'methodology' | 'findings', tab: string) => {
    if (group === 'methodology') setMethodTab(tab);
    else setFindingTab(tab);
    history.replaceState(null, '', `#${HASH_FOR_TAB[tab]}`);
  };

  return (
    <MotionConfig reducedMotion="never">
      <nav className="topbar">
        <a className="brand" href="#top">
          havesome-sdd
        </a>
        <div className="navLinks">
          {NAV.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </div>
      </nav>
      <main>
        <Hero repoPublic={repoPublic} runs={runs} />
        <div className="pageBlock" id="methodology">
          <Tabs
            label={tabs.Methodology}
            active={methodTab}
            onChange={(tab) => choose('methodology', tab)}
            tabs={[
              { id: 'method', label: 'Method', panel: <Method /> },
              { id: 'protocols', label: 'Protocols', panel: <Protocols /> },
              { id: 'cases', label: 'Cases', panel: <Cases /> },
              { id: 'autonomous', label: 'Autonomous suite', panel: <Autonomous repoPublic={repoPublic} /> },
            ]}
          />
        </div>
        <div className="pageBlock" id="findings">
          <Tabs
            label={tabs.Findings}
            active={findingTab}
            onChange={(tab) => choose('findings', tab)}
            tabs={[
              { id: 'results', label: tabs['Results tab'], panel: <Results runs={runs} /> },
              { id: 'kpis', label: tabs['Visual tab'], panel: <Kpis /> },
              { id: 'kpis-data', label: tabs['Raw tab'], panel: <KpiRaw /> },
            ]}
          />
        </div>
        <ApproachLinks />
        <Reproduce repoPublic={repoPublic} />
        <Share repoPublic={repoPublic} />
        <Suggest repoPublic={repoPublic} />
      </main>
      <Footer repoPublic={repoPublic} />
    </MotionConfig>
  );
}
