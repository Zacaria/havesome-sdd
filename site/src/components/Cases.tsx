import { motion } from 'motion/react';
import { copy, gitRef, REPO_URL } from '../site';
import { GhMark, Hl, InlineCode, SectionHead } from './common';

// Abstract glyphs: an empty grid that fills (greenfield), an existing stack receiving a new block (brownfield),
// a field of cells where flawed ones turn safe (security). Shapes only; no case content is revealed.
function GreenArt() {
  return (
    <div className="caseArt greenArt" aria-hidden>
      {Array.from({ length: 24 }, (_, k) => k).map((k) => (
        <motion.i
          key={k}
          initial={{ opacity: 0.12 }}
          whileInView={{ opacity: [0.12, 1, 0.7] }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 + ((k * 7) % 24) * 0.05, duration: 0.8 }}
        />
      ))}
    </div>
  );
}

function BrownArt() {
  return (
    <div className="caseArt brownArt" aria-hidden>
      {[90, 70, 84, 60].map((w) => (
        <i key={w} style={{ width: `${w}%` }} />
      ))}
      <motion.i
        className="newBlock"
        initial={{ x: 60, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.6, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

const FLAWED = [3, 9, 14, 20];
function SecurityArt() {
  return (
    <div className="caseArt securityArt" aria-hidden>
      {Array.from({ length: 24 }, (_, k) => k).map((k) => (
        <motion.i
          key={k}
          initial={{ backgroundColor: FLAWED.includes(k) ? '#FFB347' : '#0e1220' }}
          whileInView={{
            backgroundColor: FLAWED.includes(k) ? ['#FFB347', '#FFB347', '#7CF4FF'] : '#0e1220',
          }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 + FLAWED.indexOf(k) * 0.35, duration: 1 }}
        />
      ))}
    </div>
  );
}

function RunControlArt() {
  return (
    <div className="caseArt runControlArt" aria-hidden>
      {Array.from({ length: 12 }, (_, k) => k).map((k) => (
        <motion.i
          key={k}
          initial={{ opacity: 0.12 }}
          whileInView={{ opacity: k === 7 ? [0.12, 0.8, 0.15, 0.8] : [0.12, 0.8] }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 + k * 0.16, duration: k === 7 ? 1.2 : 0.4 }}
        />
      ))}
    </div>
  );
}

function PokemonArt() {
  return (
    <div className="caseArt runControlArt" aria-hidden>
      {Array.from({ length: 12 }, (_, k) => k).map((k) => (
        <motion.i
          key={k}
          initial={{ opacity: 0.12 }}
          whileInView={{ opacity: [0.12, 0.8] }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 + k * 0.12, duration: 0.4 }}
        />
      ))}
    </div>
  );
}

const CASES = [
  { name: 'Greenfield', Art: GreenArt },
  { name: 'Brownfield', Art: BrownArt },
  { name: 'Security', Art: SecurityArt },
  { name: 'Run control', Art: RunControlArt },
  { name: 'Pokemon battle', Art: PokemonArt },
];

const AUTO_CASES = ['meme-train', 'hermes-pilotage', 'pathfinding'] as const;

function CaseArt({ name }: { name: (typeof AUTO_CASES)[number] }) {
  if (name === 'meme-train')
    return (
      <div className="caseArt autoTrain" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    );
  if (name === 'hermes-pilotage')
    return (
      <div className="caseArt autoBars" aria-hidden="true">
        {[75, 45, 90, 60].map((width) => (
          <i key={width} style={{ width: `${width}%` }} />
        ))}
      </div>
    );
  return (
    <div className="caseArt autoBridge" aria-hidden="true">
      <div className="autoCluster">
        <i />
        <i />
        <i />
      </div>
      <i className="autoLink" />
      <div className="autoCluster">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

export function Cases({ repoPublic }: { repoPublic: boolean }) {
  const c = copy.Cases;
  return (
    <section className="section" id="cases">
      <SectionHead section={c} index="03" />
      <div className="caseGroup">
        <h3>{c['Group interactive']}</h3>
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
                <span className="statusBadge">{c['Badge interactive']}</span>
                <Art />
                <h3>
                  <Hl text={item.Title} />
                </h3>
                <p>{item.Need}</p>
                <details className="autoDetails">
                  <summary>{c['Details label']}</summary>
                  <dl>
                    {['Asked', 'Expected', 'Given to the agent'].map((field) => (
                      <div key={field}>
                        <dt>{field}</dt>
                        <dd>
                          <InlineCode text={item[field]} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </motion.article>
            );
          })}
        </div>
        <p className="fine">{c.children.Security.Pinned}</p>
      </div>
      <div className="caseGroup">
        <h3>
          <InlineCode text={c['Group autonomous']} />
        </h3>
        <p className="fine">{c.Contrast}</p>
        <div className="cases">
          {AUTO_CASES.map((name, i) => {
            const item = c.children[name];
            const projectName = new URL(item.Repository).pathname.replace(/^\/+|\/+$/g, '');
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
                <span className="statusBadge">{c['Badge autonomous']}</span>
                <CaseArt name={name} />
                <h3>
                  <Hl text={item.Title} />
                </h3>
                <p>
                  <InlineCode text={item.Project} />
                </p>
                <details className="autoDetails">
                  <summary>{c['Details label']}</summary>
                  <dl>
                    {['Asked', 'Hidden tests', 'Why it is realistic', 'Pinned'].map((field) => (
                      <div key={field}>
                        <dt>{field}</dt>
                        <dd>
                          <InlineCode text={item[field]} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <footer className="autoLinks">
                    {repoPublic ? (
                      <>
                        <a href={item.Repository}>
                          <GhMark />
                          {projectName}
                        </a>
                        <a href={`${REPO_URL}/tree/${gitRef}/cases/${item.Case}`}>
                          <GhMark />
                          {c['Case link']}
                        </a>
                      </>
                    ) : (
                      <span>{projectName}</span>
                    )}
                  </footer>
                </details>
              </motion.article>
            );
          })}
        </div>
        <p className="fine">{c['Status line']}</p>
      </div>
    </section>
  );
}
