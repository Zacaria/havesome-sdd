import { expect, it } from 'vitest';
import { discoveryFiles } from '../discovery';
import data from './generated/data.json';
import approaches from './generated/approaches.json';

it('generates discovery URLs for every route', () => {
  const files = discoveryFiles(data, approaches);
  for (const path of [
    '/',
    '/approaches',
    '/legal',
    '/privacy',
    ...approaches.map((a) => `/approaches/${a.name}`),
  ])
    expect(files['sitemap.xml']).toContain(`https://havesome-sdd.vercel.app${path}`);
  for (const a of approaches)
    expect(files['llms.txt']).toContain(`https://havesome-sdd.vercel.app/approaches/${a.name}`);
  expect(files['robots.txt']).toContain('https://havesome-sdd.vercel.app/sitemap.xml');
  expect(files['llms.txt']).toContain('https://github.com/Zacaria/havesome-sdd');
});
