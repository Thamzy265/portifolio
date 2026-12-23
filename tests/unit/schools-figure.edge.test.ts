// Tester edge cases for the CGA-sourced school and teacher figures (commit 43c02e7):
// the built HTML must never carry "300+ schools" or a leaked placeholder, and the
// figure matcher must keep telling "300" from "1,300" and from text with no number.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import bioJson from '@/data/bio.json';
import { hasNumber, isPlaceholder } from '@/lib/content';

const OUT = join(process.cwd(), 'out');
const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : /\.(html|txt)$/.test(n) ? [p] : [];
  });
const built = existsSync(OUT);
const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

describe.skipIf(!built)('built out/ (run npm run build first)', () => {
  const files = built ? walk(OUT).filter((f) => !f.includes('__forms')) : [];
  const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&');

  it('no page, meta, OG or flight payload says "300+" next to schools', () => {
    expect(files.length).toBeGreaterThan(2);
    for (const f of files) {
      const t = decode(readFileSync(f, 'utf8'));
      expect(t, f).not.toMatch(/300\s*\+[^<"]{0,40}schools?/i);
      expect(t, f).not.toMatch(/schools?[^<"]{0,40}300\s*\+/i);
    }
  });

  it('/projects renders exactly 300 as the education headline and keeps 300+ agents', () => {
    const t = readFileSync(join(OUT, 'projects.html'), 'utf8');
    const edu = bioJson.industries.find((i) => i.id === 'education')!;
    expect(t).toMatch(new RegExp(`<b[^>]*>${esc(edu.headline.value)}</b><span>${esc(edu.headline.label)}</span>`));
    expect(t).toContain('300+ agents');
  });

  it('no PLACEHOLDER reaches <title>, meta or Open Graph/Twitter tags on any page', () => {
    for (const f of files.filter((x) => x.endsWith('.html'))) {
      const head = readFileSync(f, 'utf8').match(/<head>[\s\S]*?<\/head>/)?.[0] ?? '';
      expect(head, f).not.toMatch(/PLACEHOLDER/);
    }
  });
});

describe('figure matcher', () => {
  it('accepts 300 as a whole number and rejects 1,300 / 3000 / 300.5 lookalikes', () => {
    expect(hasNumber('300 primary schools', '300')).toBe(true);
    expect(hasNumber('1,300 primary schools', '300')).toBe(false);
    expect(hasNumber('3000 schools', '300')).toBe(false);
    expect(hasNumber('300.5 schools', '300')).toBe(false);
  });
  it('rejects text with no number, and a headline that is a placeholder', () => {
    expect(hasNumber('Primary schools on one attendance system', '300')).toBe(false);
    expect(hasNumber('[PLACEHOLDER: count]', '300')).toBe(false);
  });
  it('the production-systems fact stays a placeholder; the education headline is not one', () => {
    const facts = (bioJson as { facts: { value: string; label: string }[] }).facts;
    const prod = facts.find((f) => /production systems/i.test(f.label))!;
    expect(isPlaceholder(prod.value)).toBe(true);
    const edu = bioJson.industries.find((i) => i.id === 'education')!;
    expect(isPlaceholder(edu.headline.value)).toBe(false);
    expect(edu.headline.value).toMatch(/^\d+$/);
  });
});
