// Tester edge cases for the production-systems fact (PM decision 2026-12-21, commit 9033377):
// it is "10+" everywhere it appears, and no production-systems placeholder survives in the data,
// the built pages, the flight payload or the head tags. Other "[PLACEHOLDER: screenshot ...]"
// captions on /projects are different content and stay.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import CountUp, { parseCount } from '@/components/CountUp';
import bioJson from '@/data/bio.json';
import { parseBio } from '@/lib/content';

const bio = parseBio(bioJson);
const OUT = join(process.cwd(), 'out');
const built = existsSync(OUT);
const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : /\.(html|txt)$/.test(n) ? [p] : [];
  });
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\\u0026/g, '&');
const dataFiles = readdirSync('data').filter((f) => f.endsWith('.json'));

describe('data: the facts strip', () => {
  it('is exactly 8 years / 10+ production systems / 8 countries, in that order', () => {
    expect(bio.facts.map((f) => [f.value, f.label])).toEqual([
      ['8', 'years building'],
      ['10+', 'production systems'],
      ['8', 'countries'],
    ]);
  });

  it('exactly one fact is about production systems, and its value is the string "10+" (not 10, "10 +" or "10+ ")', () => {
    const facts = bio.facts.filter((f) => /production systems/i.test(f.label));
    expect(facts).toHaveLength(1);
    expect(facts[0].value).toBe('10+');
    expect(typeof facts[0].value).toBe('string');
  });

  it('no data file states a different production-systems count', () => {
    for (const f of dataFiles) {
      const text = readFileSync(join('data', f), 'utf8');
      for (const m of text.matchAll(/(\[PLACEHOLDER: count\]|\d[\d,]*\+?)\s*(?:\\"[^"]*\\")?[^"\n]{0,3}production systems/gi)) {
        expect(m[1], `${f}: "${m[0]}"`).toBe('10+');
      }
      expect(text, f).not.toMatch(/\[PLACEHOLDER: count\]/);
    }
  });
});

describe('CountUp with the real fact', () => {
  it('server-renders 10+ with no placeholder class (the number is readable before any script runs)', () => {
    const fact = bio.facts.find((f) => /production systems/.test(f.label))!;
    const html = renderToStaticMarkup(createElement(CountUp, { value: fact.value }));
    expect(html).toBe('<b>10+</b>');
  });

  // Regression lock: parseCount is unchanged by the commit; it pins what makes "10+" animate and
  // what makes the animation end on the "+" (suffix), so a parser change cannot silently drop it.
  it('parseCount treats "10+" as a count of 10 with a "+" suffix and a placeholder as plain text', () => {
    expect(parseCount('10+')).toEqual({ to: 10, suffix: '+' });
    expect(parseCount('[PLACEHOLDER: count]')).toBeNull();
    expect(parseCount('10 +')).toBeNull();
  });
});

describe.skipIf(!built)('built out/ production systems (run npm run build first)', () => {
  const files = built ? walk(OUT).filter((f) => !f.includes('__forms')) : [];

  it('no built page or flight payload holds the [PLACEHOLDER: count] text', () => {
    expect(files.length).toBeGreaterThan(2);
    for (const f of files) expect(decode(readFileSync(f, 'utf8')), f).not.toMatch(/\[PLACEHOLDER: count\]/);
  });

  it('no <head> (title, meta, Open Graph, Twitter) on any page mentions PLACEHOLDER or the production-systems count', () => {
    for (const f of files.filter((x) => x.endsWith('.html'))) {
      const head = readFileSync(f, 'utf8').match(/<head>[\s\S]*?<\/head>/)?.[0] ?? '';
      expect(head, f).not.toMatch(/PLACEHOLDER/);
      expect(head, f).not.toMatch(/production systems/i);
    }
  });

  it('the About strip renders <b>10+</b> beside "production systems" in the server HTML, and the payload carries "10+"', () => {
    const html = decode(readFileSync(join(OUT, 'index.html'), 'utf8'));
    expect(html.includes('<p class="stat"><b>10+</b><span>production systems</span></p>'), 'server HTML stat').toBe(true);
    const want = '"value":"10+","label":"production systems"';
    // index.html embeds the payload with escaped quotes; index.txt holds it raw.
    expect(readFileSync(join(OUT, 'index.html'), 'utf8').includes(want.replace(/"/g, '\\"')), 'index.html payload').toBe(true);
    expect(readFileSync(join(OUT, 'index.txt'), 'utf8').includes(want), 'index.txt payload').toBe(true);
  });

  it('every "N production systems" in a built page says 10+', () => {
    for (const f of files) {
      for (const m of decode(readFileSync(f, 'utf8')).matchAll(/(\d[\d,]*\+?)\s+production systems/g)) {
        expect(m[1], `${f}: ${m[0]}`).toBe('10+');
      }
    }
  });
});
