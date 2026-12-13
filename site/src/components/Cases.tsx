import { motion } from 'motion/react';
import { copy } from '../site';
import { Hl, SectionHead } from './common';

// Abstract glyphs: an empty grid that fills (greenfield), an existing stack receiving a new block (brownfield),
// a field of cells where flawed ones turn safe (security). Shapes only; no case content is revealed.
function GreenArt() {
  return (
    <div className="caseArt greenArt" aria-hidden>
      {Array.from({ length: 24 }, (_, k) => (
        <motion.i key={k} initial={{ opacity: 0.12 }} whileInView={{ opacity: [0.12, 1, 0.7] }} viewport={{ once: true }} transition={{ delay: 0.3 + ((k * 7) % 24) * 0.05, duration: 0.8 }} />
      ))}
    </div>
  );
}

function BrownArt() {
  return (
    <div className="caseArt brownArt" aria-hidden>
      {[90, 70, 84, 60].map((w, k) => (
        <i key={k} style={{ width: `${w}%` }} />
      ))}
      <motion.i className="newBlock" initial={{ x: 60, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.6, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
}

const FLAWED = [3, 9, 14, 20];
function SecurityArt() {
  return (
    <div className="caseArt securityArt" aria-hidden>
      {Array.from({ length: 24 }, (_, k) => (
        <motion.i
          key={k}
          initial={{ backgroundColor: FLAWED.includes(k) ? '#FFB347' : '#0e1220' }}
          whileInView={{ backgroundColor: FLAWED.includes(k) ? ['#FFB347', '#FFB347', '#7CF4FF'] : '#0e1220' }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 + FLAWED.indexOf(k) * 0.35, duration: 1 }}
        />
      ))}
    </div>
  );
}

function RunControlArt() {
  return <div className="caseArt runControlArt" aria-hidden>
    {Array.from({ length: 12 }, (_, k) => <motion.i key={k} initial={{ opacity: 0.12 }}
      whileInView={{ opacity: k === 7 ? [0.12, 0.8, 0.15, 0.8] : [0.12, 0.8] }}
      viewport={{ once: true }} transition={{ delay: 0.3 + k * 0.16, duration: k === 7 ? 1.2 : 0.4 }} />)}
  </div>;
}

const CASES = [
  { name: 'Greenfield', Art: GreenArt },
  { name: 'Brownfield', Art: BrownArt },
  { name: 'Security', Art: SecurityArt },
  { name: 'Run control', Art: RunControlArt },
];

export function Cases() {
  const c = copy.Cases;
  return (
    <section className="section" id="cases">
      <SectionHead section={c} index="03" />
      <div className="cases">
        {CASES.map(({ name, Art }, i) => {
          const item = c.children[name];
          return (
            <motion.article
              key={name}
              className="caseCard"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.12, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <b className="caseTag">
                TRACK 0{i + 1} · {String(item.Tag).toUpperCase()}
              </b>
              <Art />
              <h3>
                <Hl text={item.Title} />
              </h3>
              <p>{item.Need}</p>
            </motion.article>
          );
        })}
      </div>
      <p className="fine">{c.children.Security.Pinned}</p>
    </section>
  );
}