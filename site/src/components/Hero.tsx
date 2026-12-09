import { useState } from 'react';
import { copy, conditionsLine } from '../site';
import { Em } from './common';
import { DitherCanvas } from './DitherCanvas';

const g = (u: number) => u < .5 ? .4 * u : 42 * Math.exp(-((u - .5) * 14)) * Math.min(1, (u - .5) * 80) + .2;
export function Hero({ repoPublic }: { repoPublic: boolean }) {
  const h = copy.Hero, [time, setTime] = useState(2900), p = (time % 4800) / 4800;
  const points = Array.from({ length: 61 }, (_, i) => i / 60).filter((u) => u <= p).map((u) => `${u * 300},${63 - g(u) / 44 * 60}`).join(' ');
  return <section className="hero" id="top">
    <div className="heroScene"><DitherCanvas onFrame={setTime} /></div>
    <div className="heroHud"><span>havesome-sdd · season 1</span><span>frame {String(Math.floor(time % 4800)).padStart(4, '0')} · 1000 fps</span></div>
    <div className="heroText"><div className="eyebrow">{h.Eyebrow}</div><h1><Em text={h.Title} /></h1>
      <div className="heroLines"><p>{h['Line 1']}</p><p>{h['Line 2']}</p></div>
      <div className="actions"><a className="button primary" href="#results">{h['Primary action']}</a>{repoPublic && <a className="button secondary" href="#reproduce">{h['Secondary action']}</a>}</div>
    </div>
    <div className="telemetry"><div><span>deceleration</span><span>{g(p).toFixed(1)} g</span></div><svg viewBox="0 0 300 65" aria-hidden="true"><polyline points={points} fill="none" stroke="var(--cyan)" strokeWidth="1.5" /></svg><div><span>protocol</span><span>one-shot</span></div></div>
    <div className="heroFoot"><ul className="conditions">{conditionsLine(repoPublic).map((c) => <li key={c}>{c}</li>)}</ul></div>
    <p className="byline">{h.Byline}</p>
  </section>;
}
