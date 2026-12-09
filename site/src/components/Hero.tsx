import { useState } from 'react';
import { copy, conditionsLine } from '../site';
import { Hl } from './common';
import { DitherCanvas, CYCLE } from './DitherCanvas';

// Deceleration trace of one crash cycle: slow build-up, a spike at the wall, then decay.
const g = (u: number) => (u < 0.5 ? 0.4 * u : 42 * Math.exp(-((u - 0.5) * 14)) * Math.min(1, (u - 0.5) * 80) + 0.2);

export function Hero({ repoPublic }: { repoPublic: boolean }) {
  const h = copy.Hero;
  const [time, setTime] = useState(2900);
  const p = (time % CYCLE) / CYCLE;
  const points = Array.from({ length: 61 }, (_, i) => i / 60)
    .filter((u) => u <= p)
    .map((u) => `${(u * 300).toFixed(1)},${(63 - (g(u) / 44) * 60).toFixed(1)}`)
    .join(' ');
  return (
    <section className="hero" id="top">
      <div className="heroScene">
        <DitherCanvas onFrame={setTime} />
        <div className="heroHud">
          <span className="plate">havesome-sdd · season 1</span>
          <span className="plate">frame {String(Math.floor(time % CYCLE)).padStart(4, '0')} · 1000 fps</span>
        </div>
        <div className="telemetry">
          <div className="teleRow">
            <span>deceleration</span>
            <span>{g(p).toFixed(1)} g</span>
          </div>
          <svg viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true">
            <line x1="0" y1="63" x2="300" y2="63" />
            <line x1="150" y1="0" x2="150" y2="64" strokeDasharray="2 3" />
            <polyline points={points} />
          </svg>
          <div className="teleRow dim">
            <span>protocol</span>
            <span className="cyan">one-shot</span>
          </div>
        </div>
      </div>
      <div className="heroText">
        <div className="eyebrow"><span className="plate">{h.Eyebrow}</span></div>
        <h1>
          <Hl text={h.Title} />
        </h1>
        <div className="lede plate">
          <p>{h['Line 1']}</p>
          <p>{h['Line 2']}</p>
        </div>
        <div className="actions">
          <a className="button primary" href="#results">
            {h['Primary action']}
          </a>
          {repoPublic && (
            <a className="button secondary" href="#reproduce">
              {h['Secondary action']}
            </a>
          )}
        </div>
        <ul className="conditions">
          {conditionsLine(repoPublic).map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      <p className="byline">{h.Byline}</p>
    </section>
  );
}
