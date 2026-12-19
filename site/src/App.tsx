import { MotionConfig } from 'motion/react';
import type { Run } from './aggregate';
import { builtRepoPublic, runs as builtRuns } from './site';
import { Hero } from './components/Hero';
import { Method } from './components/Method';
import { Protocols } from './components/Protocols';
import { Cases } from './components/Cases';
import { Results } from './components/Results';
import { Kpis } from './components/Kpis';
import { Footer, Reproduce, Share, Suggest } from './components/Reproduce';
import { ApproachLinks } from './components/ApproachLinks';

const NAV = [
  ['Method', '#method'],
  ['Protocols', '#protocols'],
  ['Cases', '#cases'],
  ['Results', '#results'],
  ['KPIs', '#kpis'],
  ['Approaches', '/approaches'],
];

export function App({ repoPublic = builtRepoPublic, runs = builtRuns }: { repoPublic?: boolean; runs?: Run[] }) {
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
        <Method />
        <Protocols />
        <Cases />
        <Results runs={runs} />
        <Kpis />
        <ApproachLinks />
        <Reproduce repoPublic={repoPublic} />
        <Share repoPublic={repoPublic} />
        <Suggest repoPublic={repoPublic} />
      </main>
      <Footer repoPublic={repoPublic} />
    </MotionConfig>
  );
}