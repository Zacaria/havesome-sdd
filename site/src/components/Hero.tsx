import { motion } from 'motion/react';
import { copy, conditionsLine, approachColor } from '../site';
import { Em } from './common';

const APPROACHES = [
  { id: 'plan', name: 'Plan mode' },
  { id: 'spec-kit', name: 'spec-kit' },
  { id: 'openspec', name: 'OpenSpec' },
];
const HARNESSES = ['Codex', 'Claude Code'];

type Layout = {
  viewBox: string;
  idea: { x: number; y: number; w: number; h: number };
  tests: { x: number; y: number; w: number; h: number };
  arms: { x: number; y: number; w: number; h: number }[];
  inPath: (i: number) => string;
  outPath: (i: number) => string;
};

const wide: Layout = {
  viewBox: '0 0 1000 360',
  idea: { x: 20, y: 150, w: 150, h: 60 },
  tests: { x: 830, y: 150, w: 150, h: 60 },
  arms: [50, 150, 250].map((y) => ({ x: 395, y, w: 210, h: 66 })),
  inPath: (i) => {
    const y = 83 + i * 100;
    return `M170 180 C 285 180, 285 ${y}, 395 ${y}`;
  },
  outPath: (i) => {
    const y = 83 + i * 100;
    return `M605 ${y} C 715 ${y}, 715 180, 830 180`;
  },
};

const tall: Layout = {
  viewBox: '0 0 360 560',
  idea: { x: 110, y: 10, w: 140, h: 54 },
  tests: { x: 110, y: 496, w: 140, h: 54 },
  arms: [6, 124, 242].map((x) => ({ x, y: 224, w: 112, h: 92 })),
  inPath: (i) => {
    const x = 62 + i * 118;
    return `M180 64 C 180 150, ${x} 140, ${x} 224`;
  },
  outPath: (i) => {
    const x = 62 + i * 118;
    return `M${x} 316 C ${x} 400, 180 410, 180 496`;
  },
};

function Diagram({ layout, className }: { layout: Layout; className: string }) {
  const isTall = layout === tall;
  return (
    <svg className={`beamSvg ${className}`} viewBox={layout.viewBox} role="img" aria-label="Idea, then Plan mode, spec-kit and OpenSpec on Codex and Claude Code, then hidden tests">
      {APPROACHES.map((a, i) => {
        const color = approachColor(a.id);
        return (
          <g key={a.id}>
            {[layout.inPath(i), layout.outPath(i)].map((d, k) => (
              <g key={k}>
                <motion.path
                  d={d}
                  className="beamBase"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.1, delay: 0.3 + k * 0.5 + i * 0.12, ease: 'easeInOut' }}
                />
                <path
                  d={d}
                  pathLength={1}
                  className="beamPulse"
                  style={{ stroke: color, animationDelay: `${1.6 + i * 0.55 + k * 1.3}s` }}
                />
              </g>
            ))}
          </g>
        );
      })}

      {[
        { box: layout.idea, label: 'Idea' },
        { box: layout.tests, label: 'Hidden tests' },
      ].map(({ box, label }, k) => (
        <motion.g key={label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 + k * 1.4, duration: 0.6 }} style={{ transformOrigin: `${box.x + box.w / 2}px ${box.y + box.h / 2}px` }}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.h / 2} className={k ? 'beamNode beamNodeEnd' : 'beamNode'} />
          <text x={box.x + box.w / 2} y={box.y + box.h / 2 + 7} className="beamNodeText" textAnchor="middle">
            {label}
          </text>
        </motion.g>
      ))}

      {APPROACHES.map((a, i) => {
        const box = layout.arms[i];
        const color = approachColor(a.id);
        return (
          <motion.g key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 + i * 0.15, duration: 0.6 }}>
            <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="14" className="beamArm" style={{ stroke: color }} />
            <circle cx={box.x + 18} cy={box.y + 22} r="4" fill={color} />
            <text x={box.x + 30} y={box.y + 29} className="beamArmText">
              {a.name}
            </text>
            {isTall ? (
              HARNESSES.map((h, k) => (
                <text key={h} x={box.x + 12} y={box.y + 56 + k * 18} className="beamHarness">
                  {h}
                </text>
              ))
            ) : (
              <text x={box.x + 18} y={box.y + 52} className="beamHarness">
                {HARNESSES.join('  ·  ')}
              </text>
            )}
          </motion.g>
        );
      })}
    </svg>
  );
}

export function Hero({ repoPublic }: { repoPublic: boolean }) {
  const h = copy.Hero;
  return (
    <section className="hero" id="top">
      <motion.div className="heroText" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
        <div className="eyebrow">{h.Eyebrow}</div>
        <h1>
          <Em text={h.Title} />
        </h1>
        <div className="heroLines">
          <p>{h['Line 1']}</p>
          <p>{h['Line 2']}</p>
        </div>
        <div className="actions">
          <a className="button primary" href="#results">
            {h['Primary action']} <span aria-hidden>↓</span>
          </a>
          {repoPublic && (
            <a className="button secondary" href="#reproduce">
              {h['Secondary action']}
            </a>
          )}
        </div>
      </motion.div>

      <motion.div className="beamFrame" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 1 }}>
        <Diagram layout={wide} className="beamWide" />
        <Diagram layout={tall} className="beamTall" />
      </motion.div>

      <div className="heroFoot">
        <ul className="conditions">
          {conditionsLine(repoPublic).map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <span className="byline">{h.Byline}</span>
      </div>
    </section>
  );
}
