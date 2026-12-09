import { useEffect, useState, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import type { Copy } from '../site';

// One word per title is set in italic, as in the reference art direction.
const ITALIC_WORDS = ['survives', 'answers.', 'interrupted', 'different', 'single', 'yourself', 'send', 'journey', 'epic', 'vulnerabilities', 'live'];

export function Em({ text }: { text: string }) {
  const words = String(text).split(' ');
  const found = words.findIndex((w) => ITALIC_WORDS.includes(w.toLowerCase()));
  const i = found < 0 ? words.length - 1 : found;
  return (
    <>
      {words.slice(0, i).join(' ')}
      {i > 0 ? ' ' : ''}
      <span className="accent">{words[i]}</span>
      {i < words.length - 1 ? ' ' + words.slice(i + 1).join(' ') : ''}
    </>
  );
}

export const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
} as const;

export function SectionHead({ section, line, index }: { section: Copy; line?: ReactNode; index?: string }) {
  return (
    <motion.header className="sectionHead" {...reveal}>
      <div className="eyebrow">
        {index && <span className="eyebrowIndex">{index}</span>}
        {section.Label}
      </div>
      <h2>
        <Em text={section.Title} />
      </h2>
      {(line ?? section.Line) && <p className="lead">{line ?? section.Line}</p>}
    </motion.header>
  );
}

/** Cycles 0..count-1 every `ms` while the element is on screen (frozen on the last step for reduced motion). */
export function useCycle(ref: React.RefObject<Element | null>, count: number, ms: number): number {
  const inView = useInView(ref, { amount: 0.3 });
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduced) {
      setStep(count - 1);
      return;
    }
    if (!inView) return;
    const id = setInterval(() => setStep((s) => (s + 1) % count), ms);
    return () => clearInterval(id);
  }, [inView, reduced, count, ms]);
  return step;
}
