import { useRef } from 'react';
import { motion } from 'motion/react';
import { copy } from '../site';
import { InlineCode, SectionHead, reveal, useCycle } from './common';

const ease = [0.22, 1, 0.36, 1] as const;

function IdeaArt({ on }: { on: boolean }) {
  return (
    <div className="art ideaArt">
      <motion.div
        className="note"
        animate={{ rotate: on ? -3 : 0, y: on ? -4 : 0 }}
        transition={{ duration: 0.6, ease }}
      >
        <motion.span
          className="bulb"
          animate={{ scale: on ? [1, 1.35, 1] : 1, opacity: on ? 1 : 0.5 }}
          transition={{ duration: 1.2, repeat: on ? Infinity : 0 }}
        />
        <i style={{ width: '70%' }} />
        <i style={{ width: '45%' }} />
      </motion.div>
    </div>
  );
}

function AskArt({ on }: { on: boolean }) {
  return (
    <div className="art askArt">
      {[0, 1, 2].map((k) => (
        <motion.span
          key={k}
          className="bubble ask"
          style={{ width: `${62 - k * 12}%` }}
          initial={false}
          animate={{ opacity: on ? 1 : 0.25, x: on ? 0 : -8 }}
          transition={{ delay: on ? k * 0.35 : 0, duration: 0.45, ease }}
        >
          ?
        </motion.span>
      ))}
    </div>
  );
}

function AnswerArt({ on }: { on: boolean }) {
  return (
    <div className="art answerArt">
      <div className="brief">
        <span className="briefTag">brief</span>
        {[80, 64, 72, 50, 68, 58].map((w, k) => (
          <motion.i
            key={w}
            style={{ width: `${w}%` }}
            animate={{ backgroundColor: on && k === 2 ? '#FFB347' : '#3a2a12' }}
            transition={{ duration: 0.4, delay: on ? 0.3 : 0 }}
          />
        ))}
      </div>
      <motion.span
        className="bubble answer"
        initial={false}
        animate={{ opacity: on ? 1 : 0.2, x: on ? 0 : 10 }}
        transition={{ delay: on ? 0.7 : 0, duration: 0.5, ease }}
      >
        <i />
      </motion.span>
    </div>
  );
}

function BuildArt({ on }: { on: boolean }) {
  const rows = [
    { w: 58, kind: 'spec' },
    { w: 76, kind: 'spec' },
    { w: 40, kind: 'code' },
    { w: 66, kind: 'code' },
    { w: 52, kind: 'code' },
    { w: 30, kind: 'code' },
  ];
  return (
    <div className="art buildArt">
      {rows.map((r, k) => (
        <motion.i
          key={r.w}
          className={r.kind}
          style={{ marginLeft: r.kind === 'code' && k % 2 ? 14 : 0 }}
          initial={false}
          animate={{ width: on ? `${r.w}%` : '8%' }}
          transition={{ delay: on ? k * 0.18 : 0, duration: 0.5, ease }}
        />
      ))}
    </div>
  );
}

function TestsArt({ on }: { on: boolean }) {
  return (
    <div className="art testsArt">
      <div className="ticks">
        {[0, 1, 2, 3, 4].map((k) => (
          <motion.span
            key={k}
            initial={false}
            animate={{ opacity: on ? 1 : 0.25, scale: on ? 1 : 0.8 }}
            transition={{ delay: on ? 0.2 + k * 0.18 : 0, duration: 0.3 }}
          >
            ✓
          </motion.span>
        ))}
      </div>
      <div className="shot">
        <i />
        <i />
        <motion.b
          className="scan"
          animate={on ? { top: ['0%', '100%'] } : { top: '0%' }}
          transition={{ duration: 1.4, repeat: on ? Infinity : 0, ease: 'linear' }}
        />
      </div>
    </div>
  );
}

const ARTS = [IdeaArt, AskArt, AnswerArt, BuildArt, TestsArt];

export function Method() {
  const m = copy.Method;
  const captions: string[] = m['Schema captions'];
  const ref = useRef<HTMLDivElement>(null);
  const step = useCycle(ref, captions.length, 2600);

  return (
    <section className="section" id="method">
      <SectionHead section={m} index="01" line={<InlineCode text={m.Line} />} />
      <motion.div className="methodFlow" ref={ref} {...reveal}>
        <div className="flowTrack" aria-hidden>
          <motion.div
            className="flowFill"
            animate={{ scaleX: (step + 1) / captions.length }}
            transition={{ duration: 0.6, ease }}
          />
        </div>
        <ol className="methodSteps">
          {captions.map((caption, i) => {
            const Art = ARTS[i] ?? IdeaArt;
            const on = i === step;
            return (
              <li
                key={caption}
                className={on ? 'methodStep active' : i < step ? 'methodStep done' : 'methodStep'}
              >
                <Art on={on} />
                <span className="stepNo">0{i + 1}</span>
                <p>{caption}</p>
              </li>
            );
          })}
        </ol>
      </motion.div>
      <p className="fine methodLine">{m['Method line']}</p>
      <aside className="compareBox">
        <h3>{m.children['What we compare'].Title}</h3>
        <p>{m.children['What we compare'].Line}</p>
        <ul>
          {(m.children['What we compare'].Pointers as string[]).map((text) => (
            <li key={text}>
              <InlineCode text={text} />
            </li>
          ))}
        </ul>
        <a href="/approaches">{m.children['What we compare']['Link label']}</a>
      </aside>
    </section>
  );
}
