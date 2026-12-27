// Tester edge cases for the country count (PM decision 2026-12-21, commit e0e0093):
// the count is 8, and the built HTML and flight payload must say so everywhere.
// Perivoli's "Malawi, Namibia, Zambia" and "3 countries" lines are different facts and stay.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import bioJson from '@/data/bio.json';
import { parseBio } from '@/lib/content';

const bio = parseBio(bioJson);

const OUT = join(process.cwd(), 'out');
const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : /\.(html|txt)$/.test(n) ? [p] : [];
  });
const built = existsSync(OUT);
const decode = (s: string) =>
  s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\\u0026/g, '&');
const read = (name: string) => decode(readFileSync(join(OUT, name), 'utf8'));
const head = (name: string) => read(name).match(/<head>[\s\S]*?<\/head>/)?.[0] ?? '';
const metaDescriptions = (h: string) =>
  [
    h.match(/<meta name="description" content="([^"]*)"/)?.[1],
    h.match(/<meta property="og:description" content="([^"]*)"/)?.[1],
    h.match(/<meta name="twitter:description" content="([^"]*)"/)?.[1],
  ];

describe.skipIf(!built)('built out/ country count (run npm run build first)', () => {
  const files = built ? walk(OUT).filter((f) => !f.includes('__forms')) : [];

  it('no page, meta, OG, Twitter tag or flight payload says "6 countries" or "six countries"', () => {
    expect(files.length).toBeGreaterThan(2);
    for (const f of files) expect(decode(readFileSync(f, 'utf8')), f).not.toMatch(/\b(6|six)\s+countries\b/i);
  });

  it('home and 404 meta, OG and Twitter descriptions say "8 years across 8 countries"', () => {
    for (const page of ['index.html', '404.html']) {
      const d = metaDescriptions(head(page));
      expect(d.every(Boolean), `${page} has all three description tags`).toBe(true);
      for (const x of d) expect(x, page).toContain('8 years across 8 countries');
    }
  });

  it('/projects meta, OG and Twitter descriptions say "across eight countries"', () => {
    const d = metaDescriptions(head('projects.html'));
    expect(d.every(Boolean)).toBe(true);
    for (const x of d) expect(x).toContain('across eight countries');
  });

  it('the About lede says "across eight countries" on the home page and in its flight payload', () => {
    for (const f of ['index.html', 'index.txt']) {
      expect(read(f), f).toContain('Eight years embedded with clients across eight countries');
    }
  });

  it('the About facts strip renders 8 beside "countries" in the server HTML', () => {
    const fact = bio.facts.find((f) => f.label === 'countries');
    expect(fact?.value).toBe('8');
    expect(read('index.html')).toMatch(new RegExp(`>${fact!.value}</b>\\s*<span[^>]*>${fact!.label}<`));
  });

  it('keeps the separate Perivoli "Malawi, Namibia, Zambia" and "3 countries" lines', () => {
    const t = read('index.html');
    expect(t).toContain('Malawi, Namibia, Zambia');
    expect(t).toMatch(/\b3 countries\b/);
  });
});
