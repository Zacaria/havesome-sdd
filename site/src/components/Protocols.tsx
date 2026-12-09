import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { copy } from '../site';
import { SectionHead } from './common';

export function Protocols() {
  const p = copy.Protocols, c: string[] = p['Schema captions'], ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: .2 });
  const reduced = useReducedMotion();
  const playing = inView && !reduced;
  const transition = playing ? { duration: 10, repeat: Infinity, ease: 'linear' as const } : { duration: 0 };
  return <section className="section" id="protocols"><SectionHead section={p} index="02" /><div className="protocols" ref={ref}>
    <div className="protocolLane"><div className="laneHead">one-shot</div><div className="protocolTrack" aria-hidden="true"><motion.div className="protocolSled" animate={{ left: playing ? ['0%', '96%', '96%'] : '96%' }} transition={transition} /><div className="protocolWall" /></div><p>{c[0]}</p></div>
    <div className="protocolLane"><div className="laneHead">interrupted</div><div className="protocolTrack">
      <div className="cutMarker first"><span>cut 1</span></div><div className="cutMarker second"><span>cut 2</span></div>
      <div className="protocolWall" aria-hidden="true" />
      <motion.div className="protocolSled" aria-hidden="true" animate={{ left: playing ? ['0%', '33%', '33%', '66%', '66%', '96%'] : '96%' }} transition={transition} />
      <motion.div className="sessionBubble" aria-hidden="true" animate={{ opacity: playing ? [1, 0, 1, 0, 1, 0] : 0 }} transition={transition}>···</motion.div>
      <div className="cutRing first" aria-hidden="true" /><div className="cutRing second" aria-hidden="true" />
    </div><div className="files">{['spec.md', 'tasks.md', 'src/'].map((f) => <span key={f}>{f}</span>)}</div><div className="segmentCaptions">{c.slice(1, 4).map((text) => <p key={text}>{text}</p>)}</div></div>
    <p className="gateCaption">{c[4]}</p>
  </div></section>;
}
