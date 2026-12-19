import { motion } from 'motion/react';
import { copy, gitRef, REPO_URL } from '../site';
import { GhMark, Hl, InlineCode, SectionHead } from './common';

const CASES = ['meme-train', 'hermes-pilotage', 'pathfinding'] as const;

function CaseArt({ name }: { name: typeof CASES[number] }) {
  if (name === 'meme-train') return <div className="caseArt autoTrain" aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <i key={i} />)}</div>;
  if (name === 'hermes-pilotage') return <div className="caseArt autoBars" aria-hidden="true">{[75, 45, 90, 60].map((width) => <i key={width} style={{ width: `${width}%` }} />)}</div>;
  return <div className="caseArt autoBridge" aria-hidden="true"><div className="autoCluster"><i /><i /><i /></div><i className="autoLink" /><div className="autoCluster"><i /><i /><i /></div></div>;
}

export function Autonomous({ repoPublic }: { repoPublic: boolean }) {
  const c = copy['Autonomous suite'];
  const protocol = c.children.Protocol;
  return <section className="section autonomous" id="autonomous">
    <SectionHead section={c} index="04" />
    <p className="fine">{c.Contrast}</p>
    <div className="autoProtocol">
      <h3>{protocol.Title}</h3>
      <div className="autoProtocolGrid">
        {(protocol.Items as string[]).map((item) => {
          const [label, ...sentence] = item.split(' · ');
          return <p key={label}><code>{label.replaceAll('`', '')}</code><span><InlineCode text={sentence.join(' · ')} /></span></p>;
        })}
      </div>
      {repoPublic && <a href={`${REPO_URL}/blob/${gitRef}/docs/no-po.md`}><GhMark />{c['Protocol link']}</a>}
    </div>
    <div className="cases">
      {CASES.map((name, i) => {
        const item = c.children[name];
        const projectName = new URL(item.Repository).pathname.replace(/^\/+|\/+$/g, '');
        return <motion.article key={name} className="caseCard" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ delay: i * 0.12, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <b className="caseTag">TRACK 0{i + 1} · {String(item.Tag).toUpperCase()}</b>
          <span className="statusBadge">{c.Status}</span>
          <CaseArt name={name} />
          <h3><Hl text={item.Title} /></h3>
          <p><InlineCode text={item.Project} /></p>
          <details className="autoDetails">
            <summary>{c['Details label']}</summary>
            <dl>{['Asked', 'Hidden tests', 'Why it is realistic', 'Pinned'].map((field) => <div key={field}><dt>{field}</dt><dd><InlineCode text={item[field]} /></dd></div>)}</dl>
            <footer className="autoLinks">{repoPublic ? <><a href={item.Repository}><GhMark />{projectName}</a><a href={`${REPO_URL}/tree/${gitRef}/cases/${item.Case}`}><GhMark />{c['Case link']}</a></> : <span>{projectName}</span>}</footer>
          </details>
        </motion.article>;
      })}
    </div>
    <p className="fine">{c['Status line']}</p>
  </section>;
}
