import { version } from '../package.json';

export type UsageEvent = 'visit' | 'click' | 'view' | 'feedback';
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 28)
    .replace(/^-+|-+$/g, '');

export function sourceOf(href: string, referrer: string): string[] {
  const url = new URL(href);
  const allowed = ['google', 'github', 'linkedin', 'reddit', 'news'];
  const utm = url.searchParams.get('utm_source')?.toLowerCase();
  if (utm) return [`src-${allowed.includes(utm) ? utm : 'other'}`];
  if (!referrer) return ['src-direct'];
  try {
    const from = new URL(referrer);
    if (from.origin === url.origin) return ['src-interne'];
    const hosts = new Map([
      ['google.com', 'google'],
      ['www.google.com', 'google'],
      ['google.fr', 'google'],
      ['www.google.fr', 'google'],
      ['github.com', 'github'],
      ['www.linkedin.com', 'linkedin'],
      ['linkedin.com', 'linkedin'],
      ['reddit.com', 'reddit'],
      ['www.reddit.com', 'reddit'],
    ]);
    return [`src-${hosts.get(from.hostname) ?? 'other'}`];
  } catch {
    return ['src-other'];
  }
}

let source: string[] = [];
export function startVisit(href: string, referrer: string, navigation: string) {
  source = sourceOf(href, referrer);
  if (navigation !== 'reload' && navigation !== 'back_forward' && source[0] !== 'src-interne')
    send('visit');
}

// The caller resolves the clickable element and its closest reproduce ancestor.
export function clickFeatures(href: string | null, insideReproduce: boolean): string[] {
  let github = false;
  try {
    github = href !== null && new URL(href).hostname === 'github.com';
  } catch {
    /* not an absolute URL */
  }
  return [
    ...(github ? ['github'] : []),
    ...(insideReproduce || href?.includes('#test-your-own-sdd-framework') ? ['reproduce'] : []),
  ];
}

export function send(event: UsageEvent, features: string[] = []) {
  try {
    const use =
      event === 'click' && features.includes('reproduce')
        ? { code: 'reproduce', label: 'clics pour reproduire' }
        : event === 'click' && features.includes('github')
          ? { code: 'github', label: 'clics vers GitHub' }
          : event === 'view' && features.some((f) => f.startsWith('case-'))
            ? { code: 'case-view', label: 'cas consultés' }
            : event === 'view' && features.some((f) => f.startsWith('approach-'))
              ? { code: 'approach-view', label: 'approches consultées' }
              : event === 'feedback'
                ? { code: 'feedback-sent', label: 'avis envoyés' }
                : {};
    void fetch('https://havesome-feedback.havesomecode.io/v1/usage', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        project: 'havesome-sdd',
        event,
        version,
        os: 'web',
        features: [...features, ...source],
        ...use,
      }),
    }).catch(() => {});
  } catch {
    /* Usage counting must never interrupt the site. */
  }
}
