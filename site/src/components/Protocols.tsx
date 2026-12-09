import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { copy } from '../site';
import { SectionHead, reveal } from './common';

const LOOP = 9; // seconds for one full interrupted run, both lanes share it

export function Protocols() {
  const p = copy.Protocols;
  const c: string[] = p['Schema captions'];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduced = useReducedMotion();
  // Loop only while on screen; otherwise (and with reduced motion) show the finished state.
  const playing = inView && !reduced;

  const loop = (times: number[]) => (playing ? { duration: LOOP, times, repeat: Infinity, ease: 'easeInOut' as const } : { duration: 0 });
  const kf = <T,>(values: T[], final: T) => (playing ? values : final);

  return (
    <section className="section" id="protocols">
      <SectionHead section={p} index="02" />
      <motion.div className="protocols" ref={ref} {...reveal}>
        <div className="lane">
          <div className="laneHead">
            <span className="chip">one-shot</span>
          </div>
          <div className="track">
            <motion.div className="bar s1 full" animate={{ scaleX: kf([0, 1, 1, 1], 1) }} transition={loop([0, 0.85, 0.97, 1])} />
          </div>
          <motion.div className="gate" animate={{ boxShadow: kf(['0 0 0 0 #c6e36b00', '0 0 0 0 #c6e36b00', '0 0 0 10px #c6e36b33', '0 0 0 0 #c6e36b00'], '0 0 0 0 #c6e36b00') }} transition={loop([0, 0.84, 0.9, 1])}>
            ✓
          </motion.div>
          <div className="laneCaps one">
            <p>{c[0]}</p>
          </div>
        </div>

        <div className="lane">
          <div className="laneHead">
            <span className="chip">interrupted</span>
          </div>
          <div className="track">
            <div className="chat" aria-hidden>
              {[0, 1, 2].map((k) => (
                <motion.span
                  key={k}
                  className={k === 1 ? 'bubble answer mini' : 'bubble ask mini'}
                  animate={{ opacity: kf([0, 0, 1, 1, 0, 0], 0.15), y: kf([6, 6, 0, 0, 14, 14], 0) }}
                  transition={loop([0, 0.02 + k * 0.05, 0.06 + k * 0.05, 0.22, 0.28, 1])}
                />
              ))}
            </div>
            <motion.div className="bar s1 third" animate={{ scaleX: kf([0, 1, 1, 1], 1) }} transition={loop([0, 0.26, 0.97, 1])} />
            <motion.div className="cut c1" animate={{ opacity: kf([0, 0, 1, 1, 0.5], 0.6), scaleY: kf([0, 0, 1, 1, 1], 1) }} transition={loop([0, 0.26, 0.3, 0.95, 1])}>
              <span>✂</span>
            </motion.div>
            <motion.div className="bar s2 third" animate={{ scaleX: kf([0, 0, 1, 1, 1], 1) }} transition={loop([0, 0.31, 0.55, 0.97, 1])} />
            <motion.div className="cut c2" animate={{ opacity: kf([0, 0, 1, 1, 0.5], 0.6), scaleY: kf([0, 0, 1, 1, 1], 1) }} transition={loop([0, 0.55, 0.59, 0.95, 1])}>
              <span>✂</span>
            </motion.div>
            <motion.div className="bar s3 third" animate={{ scaleX: kf([0, 0, 1, 1, 1], 1) }} transition={loop([0, 0.6, 0.85, 0.97, 1])} />
            <div className="files" aria-label="spec.md, tasks.md, src/">
              {['spec.md', 'tasks.md', 'src/'].map((f, k) => (
                <motion.b
                  key={f}
                  animate={{ opacity: kf([0, 0, 1, 1, 1, 0], 1), borderColor: kf(['#2b2b30', '#2b2b30', '#2b2b30', '#c6e36b', '#2b2b30', '#2b2b30'], '#2b2b30') }}
                  transition={loop([0, 0.12 + k * 0.07, 0.18 + k * 0.07, 0.48, 0.6, 1])}
                >
                  {f}
                </motion.b>
              ))}
            </div>
          </div>
          <motion.div className="gate" animate={{ boxShadow: kf(['0 0 0 0 #c6e36b00', '0 0 0 0 #c6e36b00', '0 0 0 10px #c6e36b33', '0 0 0 0 #c6e36b00'], '0 0 0 0 #c6e36b00') }} transition={loop([0, 0.84, 0.9, 1])}>
            ✓
          </motion.div>
          <div className="laneCaps three">
            <p>{c[1]}</p>
            <p>{c[2]}</p>
            <p>{c[3]}</p>
          </div>
        </div>

        <p className="gateCaption">
          <span className="gateDot">✓</span> {c[4]}
        </p>
      </motion.div>
    </section>
  );
}
