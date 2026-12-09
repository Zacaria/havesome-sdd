import { createRoot } from 'react-dom/client';
import '@fontsource/big-shoulders-display/900';
import '@fontsource/jetbrains-mono/400';
import '@fontsource/jetbrains-mono/700';
import '@fontsource/unbounded/300';
import './style.css';
import type { Approach } from './ApproachPages';
import './approach.css';

const root = createRoot(document.getElementById('root')!);
const match = location.pathname.match(/^\/approaches(?:\/([^/]+))?\/?$/);
if (match) {
  Promise.all([import('./ApproachPages'), import('./generated/approaches.json')]).then(([pages, data]) => {
    const approaches = data.default as Approach[];
    const approach = approaches.find(a => a.name === decodeURIComponent(match[1] ?? ''));
    document.title = match[1] ? `${approach?.name ?? 'Approach not found'} · havesome-sdd` : 'Approaches · havesome-sdd';
    root.render(match[1] ? approach ? <pages.ApproachPage approach={approach}/> : <main className="section"><h1>Approach not found</h1><a href="/approaches">All approaches</a></main> : <pages.ComparePage approaches={approaches}/>);
  });
} else {
  import('./App').then(({App}) => root.render(<App/>));
}
