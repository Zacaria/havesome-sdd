import { afterEach, describe, expect, it, vi } from 'vitest';
import { clickFeatures, send, sourceOf, startVisit } from './usage';

afterEach(() => vi.unstubAllGlobals());
describe('anonymous usage', () => {
  it('classifies only allowlisted sources', () => {
    expect(
      sourceOf('https://site.test/?utm_source=News&utm_campaign=Launch', 'https://google.com'),
    ).toEqual(['src-news']);
    expect(sourceOf('https://site.test/', 'https://www.google.fr/path')).toEqual(['src-google']);
    expect(sourceOf('https://site.test/', 'https://site.test/legal')).toEqual(['src-interne']);
    expect(sourceOf('https://site.test/', '')).toEqual(['src-direct']);
    expect(sourceOf('https://site.test/', 'not a URL')).toEqual(['src-other']);
    expect(sourceOf('https://site.test/', 'https://google.com.attacker.test/')).toEqual([
      'src-other',
    ]);
  });
  it('never sends source, campaign or referrer personal data in any ping', () => {
    const fetch = vi.fn().mockResolvedValue({});
    vi.stubGlobal('fetch', fetch);
    for (const [href, referrer] of [
      [
        'https://site.test/?utm_source=alice%40example.com&utm_campaign=bob%40example.com',
        'https://google.com/',
      ],
      ['https://site.test/?utm_source=google&utm_campaign=bob%40example.com', ''],
      ['https://site.test/', 'https://alice.example.com/private/bob@example.com'],
    ]) {
      startVisit(href, referrer, 'navigate');
      send('click', ['github']);
      send('view', ['case-greenfield']);
      send('feedback');
    }
    expect(fetch).toHaveBeenCalledTimes(12);
    for (const [index, call] of fetch.mock.calls.entries()) {
      const body = JSON.parse(call[1].body);
      expect(body.features).toContain(index >= 4 && index < 8 ? 'src-google' : 'src-other');
      expect(call[1].body).not.toMatch(/alice|bob|example\.com|cmp-/i);
    }
  });
  it('skips reload, history and internal navigation', () => {
    const fetch = vi.fn().mockResolvedValue({});
    vi.stubGlobal('fetch', fetch);
    startVisit('https://site.test/', '', 'reload');
    startVisit('https://site.test/', '', 'back_forward');
    startVisit('https://site.test/', 'https://site.test/legal', 'navigate');
    expect(fetch).not.toHaveBeenCalled();
    startVisit('https://site.test/', '', 'navigate');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('classifies clicks without double sending', () => {
    expect(clickFeatures('https://github.com/Zacaria/repo', true)).toEqual(['github', 'reproduce']);
    expect(clickFeatures(null, true)).toEqual(['reproduce']);
    expect(clickFeatures('https://example.com/#test-your-own-sdd-framework', false)).toEqual([
      'reproduce',
    ]);
    expect(clickFeatures('https://notgithub.com/', false)).toEqual([]);
  });
  it('assigns one fixed code and label to each use without changing features', () => {
    const fetch = vi.fn().mockResolvedValue({});
    vi.stubGlobal('fetch', fetch);
    startVisit('https://site.test/?utm_source=news', '', 'reload');
    const actions = [
      {
        event: 'click' as const,
        features: ['github', 'reproduce'],
        code: 'reproduce',
        label: 'clics pour reproduire',
      },
      {
        event: 'click' as const,
        features: ['reproduce'],
        code: 'reproduce',
        label: 'clics pour reproduire',
      },
      { event: 'click' as const, features: ['github'], code: 'github', label: 'clics vers GitHub' },
      {
        event: 'view' as const,
        features: ['case-greenfield'],
        code: 'case-view',
        label: 'cas consultés',
      },
      {
        event: 'view' as const,
        features: ['approach-plan'],
        code: 'approach-view',
        label: 'approches consultées',
      },
      { event: 'feedback' as const, features: [], code: 'feedback-sent', label: 'avis envoyés' },
    ];
    for (const action of actions) send(action.event, action.features);
    expect(fetch).toHaveBeenCalledTimes(actions.length);
    actions.forEach((action, i) => {
      const body = JSON.parse(fetch.mock.calls[i][1].body);
      expect(body).toMatchObject({
        event: action.event,
        features: [...action.features, 'src-news'],
        code: action.code,
        label: action.label,
      });
      expect(body.code).toMatch(/^[a-z0-9_-]{1,32}$/);
      expect(body.label.length).toBeLessThanOrEqual(60);
    });
    startVisit('https://site.test/', '', 'navigate');
    send('view', ['unmatched']);
    for (const call of fetch.mock.calls.slice(-2)) {
      const body = JSON.parse(call[1].body);
      expect(body).not.toHaveProperty('code');
      expect(body).not.toHaveProperty('label');
    }
  });
  it('sends the expected body and tolerates failure', () => {
    const fetch = vi.fn().mockRejectedValue(Error('offline'));
    vi.stubGlobal('fetch', fetch);
    startVisit('https://site.test/?utm_source=news', '', 'reload');
    send('click', ['github']);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('https://havesome-feedback.havesomecode.io/v1/usage');
    expect(options.keepalive).toBe(true);
    expect(JSON.parse(options.body)).toEqual({
      project: 'havesome-sdd',
      event: 'click',
      version: '1.0.0',
      os: 'web',
      features: ['github', 'src-news'],
      code: 'github',
      label: 'clics vers GitHub',
    });
    vi.stubGlobal('fetch', () => {
      throw Error('offline');
    });
    expect(() => send('feedback')).not.toThrow();
  });
});
