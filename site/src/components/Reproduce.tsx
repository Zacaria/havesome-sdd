import { useState } from 'react';
import { copy, FORMAT_URL, ISSUE_URL, PRIVATE_NOTE, REPO_URL } from '../site';
import { SectionHead } from './common';

// Commands shown under Reproduce steps 1 and 2. Both run as written; steps 3 and 4 get theirs from the runner README.
const STEP_COMMANDS: Record<number, string> = {
  0: `git clone ${REPO_URL}.git`,
  1: 'uv tool install harbor==0.26.0',
};

function CopyBlock({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="copyBlock">
      <code>{command}</code>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

export function Reproduce({ repoPublic }: { repoPublic: boolean }) {
  const c = copy['Reproduce it'];
  return (
    <section className="section narrow" id="reproduce">
      <SectionHead section={c} index="05" line={repoPublic ? c.Line : PRIVATE_NOTE} />
      {repoPublic && (
        <>
          <ol className="steps">
            {(c.Steps as string[]).map((step, i) => (
              <li key={step}>
                <span className="stepIndex">{i + 1}</span>
                <div>
                  <p>{step}</p>
                  {STEP_COMMANDS[i] && <CopyBlock command={STEP_COMMANDS[i]} />}
                </div>
              </li>
            ))}
          </ol>
          <p className="fine">{c.Note}</p>
          <a className="button primary" href={REPO_URL}>
            {c.Action} ↗
          </a>
        </>
      )}
    </section>
  );
}

export function Share({ repoPublic }: { repoPublic: boolean }) {
  const c = copy['Share your results'];
  return (
    <section className="section narrow" id="share">
      <SectionHead section={c} index="06" line={repoPublic ? c.Line : PRIVATE_NOTE} />
      {repoPublic && (
        <>
          <ul className="requirements">
            {(c.Requirements as string[]).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <a className="button primary" href={ISSUE_URL}>
            {c.Action} ↗
          </a>
        </>
      )}
    </section>
  );
}

export function Footer({ repoPublic }: { repoPublic: boolean }) {
  const f = copy.Footer;
  const links = [REPO_URL, FORMAT_URL, ISSUE_URL];
  return (
    <footer className="footer">
      <div className="wordmark">
        havesome-<em>sdd</em>
      </div>
      <p>{f.Line}</p>
      {repoPublic && (
        <nav>
          {String(f.Links)
            .split(' · ')
            .map((name, i) => (
              <a key={name} href={links[i]}>
                {name} ↗
              </a>
            ))}
        </nav>
      )}
    </footer>
  );
}
