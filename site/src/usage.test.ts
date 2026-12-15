import { afterEach, describe, expect, it, vi } from 'vitest';
import { clickFeatures, send, sourceOf, startVisit } from './usage';

afterEach(() => vi.unstubAllGlobals());
describe('anonymous usage', () => {
  it('classifies sources and campaigns', () => {
    expect(sourceOf('https://site.test/?utm_source=News&utm_campaign=Launch', 'https://google.com')).toEqual(['src-news', 'cmp-launch']);
    expect(sourceOf('https://site.test/', 'https://www.google.fr/path')).toEqual(['src-google-fr']);
    expect(sourceOf('https://site.test/', 'https://site.test/legal')).toEqual(['src-interne']);
    expect(sourceOf('https://site.test/', '')).toEqual(['src-direct']);
  });
  it('skips reload, history and internal navigation', () => {
    const fetch = vi.fn().mockResolvedValue({}); vi.stubGlobal('fetch', fetch);
    startVisit('https://site.test/', '', 'reload'); startVisit('https://site.test/', '', 'back_forward');
    startVisit('https://site.test/', 'https://site.test/legal', 'navigate');
    expect(fetch).not.toHaveBeenCalled();
    startVisit('https://site.test/', '', 'navigate'); expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('classifies clicks without double sending', () => {
    expect(clickFeatures('https://github.com/Zacaria/repo', true)).toEqual(['github', 'reproduce']);
    expect(clickFeatures(null, true)).toEqual(['reproduce']);
    expect(clickFeatures('https://example.com/#test-your-own-sdd-framework', false)).toEqual(['reproduce']);
    expect(clickFeatures('https://notgithub.com/', false)).toEqual([]);
  });
  it('sends the expected body and tolerates failure', () => {
    const fetch = vi.fn().mockRejectedValue(Error('offline')); vi.stubGlobal('fetch', fetch);
    startVisit('https://site.test/?utm_source=news', '', 'reload'); send('click', ['github']);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('https://havesome-feedback.havesomecode.io/v1/usage');
    expect(options.keepalive).toBe(true);
    expect(JSON.parse(options.body)).toEqual({project:'havesome-sdd', event:'click', version:'1.0.0', os:'web', features:['github','src-news']});
    vi.stubGlobal('fetch', () => { throw Error('offline'); }); expect(() => send('feedback')).not.toThrow();
  });
});
