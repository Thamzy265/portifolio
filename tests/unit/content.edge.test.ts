// Tester edge cases for lib/content.ts: input the build-time validation must refuse.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import bioJson from '@/data/bio.json';
import projectsJson from '@/data/projects.json';
import { ContentError, parseBio, parseProjects } from '@/lib/content';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const base = () => clone(projectsJson) as Record<string, any>[];
const bioBase = () => clone(bioJson) as Record<string, any>;

describe('parseProjects: refuses bad input', () => {
  it('rejects non-list and empty-list input', () => {
    for (const bad of [null, undefined, {}, 'x', 42, []]) expect(() => parseProjects(bad)).toThrow(ContentError);
  });

  it('rejects a list entry that is not an object', () => {
    for (const bad of [null, 'x', 7, [], [[]]]) expect(() => parseProjects([bad])).toThrow(/projects\[0\] must be an object/);
  });

  it('rejects duplicate project ids and names the id', () => {
    const p = base();
    p[1].id = p[0].id;
    expect(() => parseProjects(p)).toThrow(/duplicate project id "marketsa"/);
  });

  it('treats ids that differ only by case as different, not duplicate (documents current behaviour)', () => {
    const p = base();
    p[1].id = p[0].id.toUpperCase();
    expect(() => parseProjects(p)).not.toThrow();
  });

  it.each(['', '   ', 'Featured', 'FEATURED', 'homepage', 'more ', null, 3])('rejects placement %j', (v) => {
    const p = base();
    p[0].placement = v;
    expect(() => parseProjects(p)).toThrow(/placement/);
  });

  it.each(['', 'shipped', 'Done', null])('rejects status %j', (v) => {
    const p = base();
    p[0].status = v;
    expect(() => parseProjects(p)).toThrow(/status/);
  });

  it('rejects empty, missing and non-array achievements', () => {
    for (const v of [[], undefined, 'one', null, {}]) {
      const p = base();
      if (v === undefined) delete p[0].achievements;
      else p[0].achievements = v;
      expect(() => parseProjects(p), JSON.stringify(v)).toThrow(/achievements/);
    }
  });

  it('rejects blank, non-string and missing entries inside achievements and tags', () => {
    for (const key of ['achievements', 'tags']) {
      for (const bad of ['', '   ', 5, null]) {
        const p = base();
        p[0][key] = ['ok', bad];
        expect(() => parseProjects(p), `${key} ${JSON.stringify(bad)}`).toThrow(new RegExp(key));
      }
    }
  });

  it('requires figure to be present: null is fine, undefined or {} is not', () => {
    const a = base();
    a[0].figure = null;
    expect(() => parseProjects(a)).not.toThrow();
    const b = base();
    delete b[0].figure;
    expect(() => parseProjects(b)).toThrow(/figure is required/);
    const c = base();
    c[0].figure = {};
    expect(() => parseProjects(c)).toThrow(/figure/);
    const d = base();
    d[0].figure = { value: '8', caption: '' };
    expect(() => parseProjects(d)).toThrow(/caption/);
    const e = base();
    e[0].figure = 'From 3–5 days';
    expect(() => parseProjects(e)).toThrow(/figure/);
  });

  // The UI spec says a figure is a real number taken from the achievements. The
  // data test only checks the committed file; the parser itself should refuse a
  // figure that has no support in the achievements, or one with no digit at all.
  it('refuses a figure whose number appears in no achievement', () => {
    const p = base();
    p[0].figure = { value: '99%', caption: 'invented' };
    expect(() => parseProjects(p)).toThrow(/figure/);
  });

  it('refuses a figure with no digit ("Any number")', () => {
    const p = base();
    p[0].figure = { value: 'Any number', caption: 'of campaigns' };
    expect(() => parseProjects(p)).toThrow(/figure/);
  });

  it('rejects a screenshot with neither src+alt nor placeholder', () => {
    for (const bad of [{}, { src: '/x.png' }, { alt: 'x' }, { placeholder: '' }, null, 'x.png']) {
      const p = base();
      p[0].screenshot = bad;
      expect(() => parseProjects(p), JSON.stringify(bad)).toThrow(ContentError);
    }
  });

  it.each(['http://example.com', 'javascript:alert(1)', 'data:text/html,<b>', '//evil.example', 'HTTPS://x.example', ' https://x.example'])(
    'rejects href %j',
    (href) => {
      const p = base();
      p[0].href = href;
      expect(() => parseProjects(p)).toThrow(/href/);
    },
  );

  it('rejects an empty optional string rather than silently dropping it', () => {
    const p = base();
    p[0].client = '';
    expect(() => parseProjects(p)).toThrow(/client/);
  });

  it('error messages name the bad path, including the list index', () => {
    const p = base();
    p[2].period = '';
    expect(() => parseProjects(p)).toThrow('projects[2].period');
  });

  it('keeps HTML in strings as inert text (no stripping, no throwing)', () => {
    const p = base();
    p[0].title = '<img src=x onerror=alert(1)>';
    expect(parseProjects(p)[0].title).toBe('<img src=x onerror=alert(1)>');
  });
});

describe('parseBio: refuses bad input', () => {
  it.each([null, undefined, [], 'x'])('rejects %j', (v) => expect(() => parseBio(v)).toThrow(ContentError));

  it('rejects scenes in the wrong order, duplicated, missing or with an unknown id', () => {
    const swap = bioBase();
    [swap.scenes[0], swap.scenes[1]] = [swap.scenes[1], swap.scenes[0]];
    expect(() => parseBio(swap)).toThrow(/in that order/);
    const dup = bioBase();
    dup.scenes[1].id = 'intro';
    expect(() => parseBio(dup)).toThrow(/in that order/);
    const missing = bioBase();
    missing.scenes.pop();
    expect(() => parseBio(missing)).toThrow(/in that order/);
    const unknown = bioBase();
    unknown.scenes[4].id = 'footer';
    expect(() => parseBio(unknown)).toThrow(/scenes\[4\]\.id/);
  });

  it('rejects a whitespace-only name or scene label', () => {
    const a = bioBase();
    a.name = '   ';
    expect(() => parseBio(a)).toThrow(/bio\.name/);
    const b = bioBase();
    b.scenes[0].label = '';
    expect(() => parseBio(b)).toThrow(/scenes\[0\]\.label/);
  });

  it('rejects empty lists that the pages index into', () => {
    for (const key of ['facts', 'heroSkills', 'industries', 'capabilities', 'experience', 'selectedWork']) {
      const b = bioBase();
      b[key] = [];
      expect(() => parseBio(b), key).toThrow(new RegExp(key));
    }
  });
});

describe('data files and components never render JSON as HTML', () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|jsx?)$/.test(f) ? [p] : [];
    });

  it('uses dangerouslySetInnerHTML nowhere except escaped JSON-LD', () => {
    const hits: string[] = [];
    for (const f of [...walk('components'), ...walk('app'), ...walk('lib')]) {
      const src = readFileSync(f, 'utf8');
      if (/dangerouslySetInnerHTML|\.innerHTML\s*=|insertAdjacentHTML/.test(src)) hits.push(f);
    }
    // The one allowed use is the JSON-LD script, which escapes "<" as <.
    for (const f of hits) expect(readFileSync(f, 'utf8'), f).toContain("replace(/</g, '\\\\u003c')");
    expect(hits.filter((f) => !f.includes('app/'))).toEqual([]);
  });

  it('has no stray HTML tags in the committed JSON strings', () => {
    expect(JSON.stringify(projectsJson) + JSON.stringify(bioJson)).not.toMatch(/<\/?[a-z][^>]*>/i);
  });
});
