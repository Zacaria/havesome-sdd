import { createRoot } from 'react-dom/client';
import '@fontsource/big-shoulders-display/900';
import '@fontsource/jetbrains-mono/400';
import '@fontsource/jetbrains-mono/700';
import '@fontsource/unbounded/300';
import './style.css';
import './launch.css';
import type { Approach } from './ApproachPages';
import './approach.css';
import { clickFeatures, send, slug, startVisit } from './usage';
import { LegalPage } from './LegalPage';

startVisit(
  location.href,
  document.referrer,
  (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)
    ?.type ?? 'navigate',
);
window.addEventListener('havesome-feedback:sent', () => send('feedback'));
document.addEventListener(
  'click',
  (event) => {
    const target = event.target instanceof Element ? event.target.closest('a,button') : null;
    if (!target) return;
    const features = clickFeatures(
      target instanceof HTMLAnchorElement ? target.href : null,
      !!target.closest('#reproduce'),
    );
    if (features.length) send('click', features);
  },
  true,
);

const root = createRoot(document.getElementById('root') as HTMLElement);
const match = location.pathname.match(/^\/approaches(?:\/([^/]+))?\/?$/);
if (location.pathname === '/legal' || location.pathname === '/privacy') {
  const privacy = location.pathname === '/privacy';
  document.title = `${privacy ? 'Privacy' : 'Legal notice'} · havesome-sdd`;
  root.render(<LegalPage privacy={privacy} />);
} else if (match) {
  Promise.all([import('./ApproachPages'), import('./generated/approaches.json')]).then(
    ([pages, data]) => {
      const approaches = data.default as Approach[];
      const approach = approaches.find((a) => a.name === decodeURIComponent(match[1] ?? ''));
      if (approach && match[1]) send('view', [`approach-${slug(approach.name)}`]);
      document.title = match[1]
        ? `${approach?.name ?? 'Approach not found'} · havesome-sdd`
        : 'Approaches · havesome-sdd';
      root.render(
        match[1] ? (
          approach ? (
            <pages.ApproachPage approach={approach} />
          ) : (
            <main className="section">
              <h1>Approach not found</h1>
              <a href="/approaches">All approaches</a>
            </main>
          )
        ) : (
          <pages.ComparePage approaches={approaches} />
        ),
      );
    },
  );
} else {
  import('./App').then(({ App }) => root.render(<App />));
}
