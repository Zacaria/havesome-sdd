import { useEffect, useMemo, useRef, useState } from 'react';
import type { Run } from '../aggregate';
import { heroConfigs } from '../hero';
import { copy, conditionsLine, displayName } from '../site';
import { Hl } from './common';
import { DitherCanvas } from './DitherCanvas';

export function Hero({ repoPublic, runs }: { repoPublic: boolean; runs: Run[] }) {
  const h = copy.Hero;
  const configs = useMemo(() => heroConfigs(runs), [runs]);
  const [progress, setProgress] = useState({ step: -1, hit: false });
  const [startX, setStartX] = useState<number>();
  const lede = useRef<HTMLDivElement>(null), scene = useRef<HTMLDivElement>(null), frame = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const update = () => {
      if (!lede.current || !scene.current) return;
      const box = scene.current.getBoundingClientRect();
      const r = Math.min(box.height, box.width * .5) * .1;
      setStartX(lede.current.getBoundingClientRect().right - box.left + 1.4 * r);
    };
    const observer = new ResizeObserver(update);
    if (lede.current) observer.observe(lede.current);
    if (scene.current) observer.observe(scene.current);
    update();
    return () => observer.disconnect();
  }, []);
  const harnesses = [...new Set(configs.map((c) => c.harness))];
  return (
    <section className="hero" id="top">
      <div className="heroScene" ref={scene}>
        <DitherCanvas configs={configs} startX={startX} onFrame={(t) => { if (frame.current) frame.current.textContent = `frame ${String(Math.floor(t % 4600)).padStart(4, '0')} · 1000 fps`; }} onStep={(step, hit) => setProgress({ step, hit })} />
        <div className="heroHud">
          <span className="plate">havesome-sdd · season 1</span>
          <span className="plate" ref={frame}>frame 0000 · 1000 fps</span>
        </div>
      </div>
      {configs.length > 0 && <div className="heroScores">
        <div className="heroScoresTitle">Hidden tests passed · greenfield · one-shot{configs.every((c) => c.n === configs[0].n) && ` · mean of ${configs[0].n} runs`}</div>
        <div className="heroScoreColumns" style={{ gridTemplateColumns: `repeat(${harnesses.length}, minmax(0, 1fr))` }}>
          {harnesses.map((harness) => <div key={harness} className="heroScoreColumn">
            <div className="heroScoreHeading">{displayName(harness)}</div>
            {configs.map((c, i) => {
              if (c.harness !== harness) return null;
              const now = i === progress.step, shown = i < progress.step || (now && progress.hit);
              return <div className={`heroScoreRow ${now ? 'now' : shown ? 'done' : 'pending'}`} key={c.approach}>
                <span>{displayName(c.approach)}</span><span>{shown ? `${Math.round(c.quality)}%` : '—'}</span>
                <div className="heroScoreBar"><i style={{ width: `${shown ? c.quality : 0}%` }} /></div>
              </div>;
            })}
          </div>)}
        </div>
      </div>}
      <div className="heroText">
        <div className="eyebrow"><span className="plate">{h.Eyebrow}</span></div>
        <h1><Hl text={h.Title} /></h1>
        <div className="lede plate" ref={lede}><p>{h['Line 1']}</p><p>{h['Line 2']}</p></div>
        <div className="actions">
          <a className="button primary" href="#results">{h['Primary action']}</a>
          {repoPublic && <a className="button secondary" href="#reproduce">{h['Secondary action']}</a>}
        </div>
        <ul className="conditions">{conditionsLine(repoPublic).map((c) => <li key={c}>{c}</li>)}</ul>
      </div>
      <p className="byline">{h.Byline}</p>
    </section>
  );
}
