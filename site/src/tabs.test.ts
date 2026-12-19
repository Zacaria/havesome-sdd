import { describe, expect, it } from 'vitest';
import { tabFromHash } from './tabs';

describe('hash tabs', () => {
  it('maps section hashes onto the methodology and findings tabs', () => {
    expect(tabFromHash('#protocols')).toEqual({ block: 'methodology', tab: 'protocols' });
    expect(tabFromHash('#autonomous')).toEqual({ block: 'methodology', tab: 'autonomous' });
    expect(tabFromHash('#kpis')).toEqual({ block: 'findings', tab: 'kpis' });
    expect(tabFromHash('results')).toEqual({ block: 'findings', tab: 'results' });
    expect(tabFromHash('#kpis-data')).toEqual({ block: 'findings', tab: 'kpis-data' });
    expect(tabFromHash('#reproduce')).toBeNull();
  });
});
