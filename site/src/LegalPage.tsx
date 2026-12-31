import { marked } from 'marked';
import legal from '../content/legal.md?raw';
import { Footer } from './components/Reproduce';
import { builtRepoPublic } from './site';

export function LegalPage({ privacy }: { privacy: boolean }) {
  const sections = legal.split(/^# /m).filter(Boolean);
  const html = marked.parse(`# ${sections[privacy ? 1 : 0]}`, { async: false });
  // biome-ignore lint/security/noDangerouslySetInnerHtml: Legal markdown is bundled from the repository, not user input.
  return <><main className="section narrow legalPage"><a href="/">← Home</a><article dangerouslySetInnerHTML={{ __html: html }}/></main><Footer repoPublic={builtRepoPublic}/></>;
}
