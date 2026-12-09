import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { copy } from '../site';
import { SectionHead } from './common';

// Two tracks ending in the same wall (the hidden tests). One-shot: one sled, one driver.
// Handoff: the sled keeps rolling and changes driver at two relay posts; the repo travels with it, the chat does not.
const LOOP = 10;
const START = 0.04;
const HIT = 0.86;
const RELAY = [START + (HIT - START) / 3, START + (2 * (HIT - START)) / 3];
const FILES = ['spec.md', 'tasks.md', 'src/'];

// Opacity keyframes for driver S1, S2, S3: each is on board between two relays.
const DRIVERS: { values: number[]; times: number[] }[] = [
  { values: [1, 1, 0, 0], times: [0, RELAY[0], RELAY[0] + 0.005, 1] },
  { values: [0, 0, 1, 1, 0, 0], times: [0, RELAY[0], RELAY[0] + 0.005, RELAY[1], RELAY[1] + 0.005, 1] },
  { values: [0, 0, 1, 1], times: [0, RELAY[1], RELAY[1] + 0.005, 1] },
];

export function Protocols() {
  const p = copy.Protocols;
  const c: string[] = p['Schema captions'];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  const reduced = useReducedMotion();
  const playing = inView && !reduced;
  const loop = (times: number[]) => ({ duration: LOOP, times, repeat: Infinity, ease: 'linear' as const });
  const still = { duration: 0 };

  const sled = (drivers: number) => (
    <motion.div
      className="pSled"
      initial={false}
      animate={{ left: playing ? ['0%', '0%', '100%', '100%'] : '100%' }}
      transition={playing ? loop([0, START, HIT, 1]) : still}
    >
      {Array.from({ length: drivers }, (_, s) => (
        <motion.span
          className="pDriver"
          key={s}
          initial={false}
          animate={{ opacity: playing ? DRIVERS[drivers === 1 ? 0 : s].values.map((v) => (drivers === 1 ? 1 : v)) : s === drivers - 1 ? 1 : 0 }}
          transition={playing ? loop(DRIVERS[drivers === 1 ? 0 : s].times) : still}
        >
          S{s + 1}
        </motion.span>
      ))}
    </motion.div>
  );

  const wall = (
    <div className="pWall">
      <motion.span
        className="pRing"
        initial={false}
        animate={playing ? { scale: [0.2, 0.2, 2.6], opacity: [0, 0.85, 0] } : { scale: 1.6, opacity: 0.45 }}
        transition={playing ? { duration: LOOP, times: [0, HIT, 1], repeat: Infinity, ease: 'easeOut' } : still}
      />
    </div>
  );

  return (
    <section className="section" id="protocols">
      <SectionHead section={p} index="02" />
      <div className="protocols" ref={ref}>
        <div className="pLane">
          <div className="pHead">
            <span>one-shot</span>
            <span>1 session</span>
          </div>
          <div className="pTrack" aria-hidden="true">
            {sled(1)}
            {wall}
          </div>
          <p className="pCaption">{c[0]}</p>
        </div>

        <div className="pLane">
          <div className="pHead">
            <span>handoff</span>
            <span>3 sessions</span>
          </div>
          <div className="pTrack" aria-hidden="true">
            {[1, 2].map((k) => (
              <div className={`pRelay r${k}`} key={k}>
                <span>handoff {k}</span>
              </div>
            ))}
            {sled(3)}
            {wall}
          </div>
          <div className="pCarry">
            <span className="pCarryLabel">kept in the repo</span>
            {FILES.map((f) => (
              <span className="pFile" key={f}>
                {f}
              </span>
            ))}
            <span className="pCarryLabel dim">chat history starts empty each session</span>
          </div>
          <ol className="pSegments">
            {c.slice(1, 4).map((text, i) => (
              <li key={text}>
                <span className="pSeg">S{i + 1}</span>
                {text.replace(/^Handoff:\s*/i, '')}
              </li>
            ))}
          </ol>
        </div>

        <p className="pGate">
          <span className="pGateMark" aria-hidden="true" />
          {c[4]}
        </p>
      </div>
    </section>
  );
}
