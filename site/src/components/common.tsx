import { useEffect, useState, type ReactNode } from 'react';
import { motion, useInView } from 'motion/react';
import type { Copy } from '../site';

/** GitHub mark (Octicons mark-github), drawn in the link's own colour. Put it before the text of every github.com link. */
export function GhMark() {
  return (
    <svg className="ghMark" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  );
}

/** Render backtick-delimited code as text, without interpreting HTML. */
export function InlineCode({ text }: { text: string }) {
  // biome-ignore lint/suspicious/noArrayIndexKey: Code segments can repeat and have no independent state.
  return <>{text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}</>;
}

// One word per title is lit in amber, like the crash-test hazard paint.
const LIT_WORDS = [
  'survives',
  'answers.',
  'handed',
  'different',
  'single',
  'framework',
  'send',
  'journey',
  'epic',
  'vulnerabilities',
  'live',
];

export function Hl({ text }: { text: string }) {
  const words = String(text).split(' ');
  const found = words.findIndex((w) => LIT_WORDS.includes(w.toLowerCase()));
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

export function SectionHead({
  section,
  line,
  index,
}: {
  section: Copy;
  line?: ReactNode;
  index?: string;
}) {
  return (
    <motion.header className="sectionHead" {...reveal}>
      <div className="eyebrow">
        {index && <span className="eyebrowIndex">{index}</span>}
        {section.Label}
      </div>
      <h2>
        <Hl text={section.Title} />
      </h2>
      {(line ?? section.Line) && <p className="lead">{line ?? section.Line}</p>}
    </motion.header>
  );
}

/** Cycles 0..count-1 every `ms` while the element is on screen. */
export function useCycle(ref: React.RefObject<Element | null>, count: number, ms: number): number {
  const inView = useInView(ref, { amount: 0.3 });
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => setStep((s) => (s + 1) % count), ms);
    return () => clearInterval(id);
  }, [inView, count, ms]);
  return step;
}
