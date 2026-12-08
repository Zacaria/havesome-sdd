import { MotionConfig } from 'motion/react';
import type { Run } from './aggregate';
import { builtRepoPublic, runs as builtRuns } from './site';
import { Hero } from './components/Hero';
import { Method } from './components/Method';
import { Protocols } from './components/Protocols';
import { Cases } from './components/Cases';
import { Results } from './components/Results';
import { Footer, Reproduce, Share } from './components/Reproduce';

const NAV = [
  ['Method', '#method'],
  ['Protocols', '#protocols'],
  ['Cases', '#cases'],
  ['Results', '#results'],
];

export function App({ repoPublic = builtRepoPublic, runs = builtRuns }: { repoPublic?: boolean; runs?: Run[] }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="grain" aria-hidden />
      <nav className="topbar">
        <a className="brand" href="#top">
          havesome-<em>sdd</em>
        </a>
        <div className="navChips">
          {NAV.map(([label, href]) => (
            <a key={href} className="chip" href={href}>
              {label}
            </a>
          ))}
        </div>
      </nav>
      <main>
        <Hero repoPublic={repoPublic} />
        <Method />
        <Protocols />
        <Cases />
        <Results runs={runs} />
        <Reproduce repoPublic={repoPublic} />
        <Share repoPublic={repoPublic} />
      </main>
      <Footer repoPublic={repoPublic} />
    </MotionConfig>
  );
}
