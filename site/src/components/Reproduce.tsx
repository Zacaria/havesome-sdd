import { useState } from 'react';
import {
  CASE_ISSUE_URL,
  copy,
  FORMAT_URL,
  FRAMEWORK_ISSUE_URL,
  SHARE_URL,
  PRIVATE_NOTE,
  REPO_URL,
} from '../site';
import { GhMark, SectionHead } from './common';

// One command per Reproduce step, copied from the repository README and run there in a clean clone.
const STEP_COMMANDS: Record<number, string> = {
  0: `git clone ${REPO_URL}.git && cd havesome-sdd`,
  1: 'uv tool install harbor==0.26.0',
  2: 'claude auth login',
  3: 'cp approaches/examples/one-spec-file.toml approaches/my-framework.toml',
  4: 'cd harness && uv run sdd run --case toy --approach my-framework --harness claude-code --protocols one-shot -j 1',
  5: 'uv run sdd compare ../results/toy/claude-code__my-framework',
};

function CopyBlock({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="copyBlock">
      <code>{command}</code>
      <button
        type="button"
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
      <SectionHead section={c} index="06" line={repoPublic ? c.Line : PRIVATE_NOTE} />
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
            <GhMark />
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
      <SectionHead section={c} index="07" line={repoPublic ? c.Line : PRIVATE_NOTE} />
      {repoPublic && (
        <>
          <ul className="requirements">
            {(c.Requirements as string[]).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <a className="button primary" href={SHARE_URL}>
            <GhMark />
            {c.Action} ↗
          </a>
        </>
      )}
    </section>
  );
}

export function Suggest({ repoPublic }: { repoPublic: boolean }) {
  const c = copy['Suggest what to test'];
  return (
    <section className="section narrow" id="suggest">
      <SectionHead section={c} index="08" />
      {repoPublic && (
        <div className="actions">
          <a className="button primary" href={CASE_ISSUE_URL}>
            <GhMark />
            {c['Case action']} ↗
          </a>
          <a className="button secondary" href={FRAMEWORK_ISSUE_URL}>
            <GhMark />
            {c['Framework action']} ↗
          </a>
        </div>
      )}
      <p className="fine">{c.Note}</p>
    </section>
  );
}

export function Footer({ repoPublic }: { repoPublic: boolean }) {
  const f = copy.Footer;
  const links = [REPO_URL, FORMAT_URL, SHARE_URL];
  return (
    <footer className="footer">
      <div className="wordmark">havesome-sdd</div>
      <p>{f.Line}</p>
      <div className="feedbackPrompt">
        <span>What would you have liked to find here?</span>{' '}
        <button
          type="button"
          className="button secondary"
          onClick={() => window.dispatchEvent(new Event('havesome-feedback:open'))}
        >
          Tell us
        </button>
      </div>
      <nav aria-label="Legal and project">
        <a href="/legal">Legal notice</a>
        <span>·</span>
        <a href="/privacy">Privacy</a>
        <span>·</span>
        <a href="https://www.havesomecode.io">A HaveSomeCode project</a>
      </nav>
      {repoPublic && (
        <nav>
          {String(f.Links)
            .split(' · ')
            .map((name, i) => (
              <a key={name} href={links[i]}>
                <GhMark />
                {name} ↗
              </a>
            ))}
        </nav>
      )}
    </footer>
  );
}
