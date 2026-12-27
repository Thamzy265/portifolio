import { describe, expect, it } from 'vitest';
import bioJson from '@/data/bio.json';
import projectsJson from '@/data/projects.json';
import { parseBio, parseProjects, ContentError } from '@/lib/content';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

describe('data/projects.json', () => {
  const projects = parseProjects(projectsJson);

  it('gives every project the required fields', () => {
    for (const p of projects) {
      for (const key of ['id', 'title', 'period', 'summary', 'avatarLine', 'placement'] as const) {
        expect(typeof p[key], `${p.id}.${key}`).toBe('string');
        expect((p[key] as string).trim().length, `${p.id}.${key}`).toBeGreaterThan(0);
      }
      expect(p.achievements.length, `${p.id}.achievements`).toBeGreaterThan(0);
      expect(p.tags.length, `${p.id}.tags`).toBeGreaterThan(0);
      expect(p.screenshot, `${p.id}.screenshot`).toBeTruthy();
      expect('figure' in p, `${p.id}.figure`).toBe(true);
    }
  });

  it('has unique ids', () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('features MarketSA, Akasi CRM, TMIS and 3D, in that order', () => {
    expect(projects.filter((p) => p.placement === 'featured').map((p) => p.id)).toEqual(['marketsa', 'akasi', 'tmis', '3d']);
  });

  it('lists Perivoli, Wi De Ya and Social Cash Transfer under More work', () => {
    expect(projects.filter((p) => p.placement === 'more').map((p) => p.id)).toEqual(['perivoli', 'wideya', 'sctp']);
  });

  it('keeps every project from the old site', () => {
    const ids = projects.map((p) => p.id);
    for (const id of ['marketsa', 'akasi', 'tmis', '3d', 'perivoli', 'wideya', 'sctp', 'mesip', 'prosper', 'mel']) {
      expect(ids).toContain(id);
    }
  });

  it('only uses real numbers as figures, taken from the first achievement', () => {
    for (const p of projects) {
      if (!p.figure) continue;
      expect(p.figure.value, p.id).toMatch(/\d/);
      expect(p.figure.value, p.id).not.toMatch(/any number/i);
      expect(p.figure.value, p.id).not.toMatch(/2\s*→\s*1/);
      const digits = p.figure.value.match(/[\d.,–-]+/g)!.join(' ');
      for (const d of digits.split(/\s+/)) expect(p.achievements[0], `${p.id} figure ${d}`).toContain(d.replace(/^[–-]|[–-]$/g, ''));
    }
  });

  it('never shows "Any number" or "2 → 1" as a figure anywhere in the file', () => {
    const text = JSON.stringify(projectsJson.map((p: { figure: unknown }) => p.figure));
    expect(text).not.toMatch(/any number/i);
    expect(text).not.toMatch(/2 → 1/);
  });

  it('fails loudly when a required field is missing', () => {
    const broken = clone(projectsJson) as Record<string, unknown>[];
    delete broken[0].avatarLine;
    expect(() => parseProjects(broken)).toThrow(ContentError);
    expect(() => parseProjects(broken)).toThrow(/avatarLine/);
  });

  it('status is optional: a project with no status parses and has none (F5)', () => {
    const p = clone(projectsJson) as Record<string, unknown>[];
    delete p[0].status;
    const parsed = parseProjects(p);
    expect(parsed[0].status).toBeUndefined();
    expect('status' in parsed[0]).toBe(false);
  });

  it('only the four featured projects carry a status; the six with no source have none (F5)', () => {
    const withStatus = Object.fromEntries(projects.filter((p) => p.status).map((p) => [p.id, p.status]));
    expect(withStatus).toEqual({ marketsa: 'Shipped', akasi: 'Building now', tmis: 'Shipped', '3d': 'Building now' });
    for (const id of ['perivoli', 'wideya', 'sctp', 'mesip', 'prosper', 'mel']) {
      expect(projects.find((p) => p.id === id)!.status, id).toBeUndefined();
    }
  });

  it('rejects an unknown placement or status', () => {
    const a = clone(projectsJson) as Record<string, unknown>[];
    a[0].placement = 'homepage';
    expect(() => parseProjects(a)).toThrow(/placement/);
    const b = clone(projectsJson) as Record<string, unknown>[];
    b[0].status = 'Done';
    expect(() => parseProjects(b)).toThrow(/status/);
  });
});

describe('data/bio.json', () => {
  const bio = parseBio(bioJson);

  it('has five scenes in order, each with an avatarLine', () => {
    expect(bio.scenes.map((s) => s.id)).toEqual(['intro', 'about', 'projects', 'skills', 'contact']);
    for (const s of bio.scenes) expect(s.avatarLine.trim().length, s.id).toBeGreaterThan(0);
  });

  it('says 8 years and 8 countries, never 7 years', () => {
    expect(bio.facts.find((f) => /years/.test(f.label))?.value).toBe('8');
    expect(bio.facts.find((f) => /countries/.test(f.label))?.value).toBe('8');
    expect(JSON.stringify(bioJson)).not.toMatch(/\b6 countries\b|\bsix countries\b/i);
    expect(JSON.stringify(bioJson)).not.toMatch(/\b7 years\b|\bSeven years\b|7 years in/i);
  });

  it('the "production systems" count is 10+ (PM decision 2026-12-21), with no PLACEHOLDER left in the facts', () => {
    const fact = bio.facts.find((f) => /production systems/.test(f.label))!;
    expect(fact.value).toBe('10+');
    for (const f of bio.facts) expect(f.value).not.toMatch(/PLACEHOLDER/);
    // Search and share previews still don't carry the count.
    expect(bio.seo.description).not.toMatch(/production systems/);
  });

  it('the school figures are the CGA-sourced numbers, with no 300+ schools claim (PM decision 2026-12-17)', () => {
    const text = JSON.stringify(bioJson);
    expect(text).not.toMatch(/300\+[^"]{0,3}schools/i);
    const edu = bio.industries.find((i) => i.id === 'education')!;
    expect(edu.headline.value).toBe('300');
    expect(edu.proof).toContain('300 primary schools');
    expect(edu.proof).toContain('23,000 teachers');
    expect(bio.selectedWork[0].detail.startsWith('23,000+ teachers registered')).toBe(true);
    for (const f of [edu.headline.value, edu.headline.label, edu.proof, bio.selectedWork[0].detail]) expect(f).not.toMatch(/PLACEHOLDER/);
  });

  it('search and share text (meta, Open Graph, Twitter) has no [PLACEHOLDER] (N2)', () => {
    for (const [k, v] of Object.entries(bio.seo)) expect(JSON.stringify(v), `seo.${k}`).not.toMatch(/PLACEHOLDER/);
  });

  it('keeps the sections that move to /projects', () => {
    expect(bio.industries.length).toBe(3);
    expect(bio.capabilities.length).toBe(7);
    expect(bio.experience.length).toBe(4);
    expect(bio.showcase.points.length).toBe(4);
  });

  it('every non-placeholder industry headline number appears in its proof', () => {
    // "3-level", "300" and "300+" each have their number in the proof today.
    expect(() => parseBio(clone(bioJson))).not.toThrow();
    expect(bio.industries.map((i) => i.headline.value)).toEqual(['300', '3-level', '300+']);
  });

  it('rejects an industry headline whose number is not in its proof', () => {
    const broken = clone(bioJson) as { industries: { headline: { value: string } }[] };
    broken.industries[0].headline.value = '301';
    expect(() => parseBio(broken)).toThrow(/industries\[0\].*headline.*301.*proof/);
  });

  it('accepts a [PLACEHOLDER: …] industry headline without a number check', () => {
    const ok = clone(bioJson) as { industries: { headline: { value: string } }[] };
    ok.industries[0].headline.value = '[PLACEHOLDER: school count]';
    expect(() => parseBio(ok)).not.toThrow();
  });

  it('fails loudly when a scene loses its avatarLine', () => {
    const broken = clone(bioJson) as { scenes: Record<string, unknown>[] };
    delete broken.scenes[2].avatarLine;
    expect(() => parseBio(broken)).toThrow(/scenes\[2\]\.avatarLine/);
  });
});
