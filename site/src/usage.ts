import { version } from '../package.json';

export type UsageEvent = 'visit' | 'click' | 'view' | 'feedback';
export const slug = (s: string) => s.toLowerCase().replace(/^www\./, '').replace(/[^a-z0-9]+/g, '-').slice(0, 28).replace(/^-+|-+$/g, '');

export function sourceOf(href: string, referrer: string): string[] {
  const url = new URL(href);
  let ref = '';
  try {
    const from = new URL(referrer);
    ref = from.host === url.host ? 'interne' : slug(from.hostname);
  } catch { /* No referrer. */ }
  const src = slug(url.searchParams.get('utm_source') ?? '') || ref || 'direct';
  const campaign = slug(url.searchParams.get('utm_campaign') ?? '');
  return campaign ? [`src-${src}`, `cmp-${campaign}`] : [`src-${src}`];
}

let source: string[] = [];
export function startVisit(href: string, referrer: string, navigation: string) {
  source = sourceOf(href, referrer);
  if (navigation !== 'reload' && navigation !== 'back_forward' && source[0] !== 'src-interne') send('visit');
}

// The caller resolves the clickable element and its closest reproduce ancestor.
export function clickFeatures(href: string | null, insideReproduce: boolean): string[] {
  let github = false;
  try { github = href !== null && new URL(href).hostname === 'github.com'; } catch { /* not an absolute URL */ }
  return [...(github ? ['github'] : []), ...(insideReproduce || !!href?.includes('#test-your-own-sdd-framework') ? ['reproduce'] : [])];
}

export function send(event: UsageEvent, features: string[] = []) {
  try {
    void fetch('https://havesome-feedback.havesomecode.io/v1/usage', {
      method: 'POST', headers: { 'content-type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ project: 'havesome-sdd', event, version, os: 'web', features: [...features, ...source] }),
    }).catch(() => {});
  } catch { /* Usage counting must never interrupt the site. */ }
}
