// Upgrade regression locks for the static export in out/ (Next 15.1.4 -> 15.5.31).
// Needs `npm run build` first (the check command builds before testing). OUT_DIR
// points the same checks at another build, e.g. a build of the pre-upgrade commit.
// tests/unit/fixtures/head-tags.txt was first captured from the 232c77c (Next 15.1.4) build and
// recaptured on 19f661a for the PM-approved 6 -> 8 countries change (only those words differ):
// every <title>, <meta> and <link rel=icon|canonical> plus the JSON-LD.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const OUT = process.env.OUT_DIR ?? 'out';
const read = (p: string) => readFileSync(join(OUT, p), 'utf8');

// Fail (not skip) when out/ is missing or stale: these are lock tests, and a skip would let a
// run without a build pass silently. (The other built-HTML tests skip; they are extra checks.)
beforeAll(() => {
  if (!existsSync(join(OUT, 'index.html'))) throw new Error(`${OUT}/index.html is missing: run npm run build first`);
  if (process.env.OUT_DIR) return; // a build of another commit is allowed to be older than the sources
  const built = statSync(join(OUT, 'index.html')).mtimeMs;
  const inputs = ['package-lock.json', ...(existsSync('data') ? readdirSync('data').filter((f) => f.endsWith('.json')).map((f) => join('data', f)) : [])];
  const newer = inputs.filter((f) => statSync(f).mtimeMs > built);
  if (newer.length) throw new Error(`${OUT}/ is older than ${newer.join(', ')}: run npm run build first`);
});

const walk = (dir: string): string[] =>
  readdirSync(join(OUT, dir)).flatMap((n) => {
    const rel = join(dir, n);
    return statSync(join(OUT, rel)).isDirectory() ? walk(rel) : [rel];
  });

describe('static export files', () => {
  it.each(['index.html', 'projects.html', '404.html', '__forms.html', 'sitemap.xml', 'robots.txt', 'favicon.svg', 'avatar/avatar.jpeg'])(
    'emits %s',
    (f) => expect(existsSync(join(OUT, f)), f).toBe(true),
  );

  it('copies every avatar clip and everything else in public/ into out/', () => {
    const publicFiles = (function w(d: string): string[] {
      return readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? w(join(d, n)).map((x) => join(n, x)) : [n]));
    })('public');
    expect(publicFiles).toEqual(expect.arrayContaining(['__forms.html', 'avatar/idle.mp4', 'avatar/avatar.jpeg']));
    for (const f of publicFiles) expect(existsSync(join(OUT, f)), f).toBe(true);
  });

  it('keeps __forms.html byte-identical to public/__forms.html, with the Netlify form markers', () => {
    const html = read('__forms.html');
    expect(html).toBe(readFileSync('public/__forms.html', 'utf8'));
    expect(html).toContain('data-netlify="true"');
    expect(html).toContain('netlify-honeypot="bot-field"');
    expect(html).toContain('name="form-name" value="contact"');
  });

  it('writes route files flat (projects.html, not projects/index.html) so /projects resolves without a trailing slash', () => {
    expect(existsSync(join(OUT, 'projects.html'))).toBe(true);
    expect(existsSync(join(OUT, 'projects', 'index.html'))).toBe(false);
  });

  it('lists exactly / and /projects in the sitemap on https://wnasoni.com, and points robots.txt at it', () => {
    const locs = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(['https://wnasoni.com/', 'https://wnasoni.com/projects']);
    expect(read('robots.txt')).toBe('User-agent: *\nAllow: /\n\nSitemap: https://wnasoni.com/sitemap.xml');
  });
});

describe('self-hosted fonts and no third-party or local URLs', () => {
  const fonts = () => readdirSync(join(OUT, '_next/static/media')).filter((f) => f.endsWith('.woff2'));
  const html = () => ['index.html', 'projects.html', '404.html', '__forms.html'].map((f) => [f, read(f)] as const);
  const css = () => readdirSync(join(OUT, '_next/static/css')).filter((f) => f.endsWith('.css')).map((f) => [f, read(`_next/static/css/${f}`)] as const);

  it('emits woff2 files under _next/static/media', () => {
    expect(fonts().length).toBeGreaterThanOrEqual(5);
  });

  it('references emitted woff2 files from the CSS and preloads them in the HTML, none missing on disk', () => {
    const refs = new Set(css().flatMap(([, c]) => [...c.matchAll(/url\(\/_next\/static\/media\/([^)]+\.woff2)\)/g)].map((m) => m[1])));
    expect(refs.size).toBeGreaterThanOrEqual(5);
    for (const r of refs) expect(fonts(), r).toContain(r);
    const preloads = [...read('index.html').matchAll(/rel="preload" href="\/_next\/static\/media\/([^"]+)" as="font"/g)].map((m) => m[1]);
    expect(preloads.length).toBeGreaterThan(0);
    for (const p of preloads) expect(fonts(), p).toContain(p);
  });

  it('never loads Google Fonts from HTML, CSS or scripts', () => {
    const all = [...html(), ...css(), ...walk('_next/static/chunks').map((f) => [f, read(f)] as const)];
    for (const [name, text] of all) expect(text, name).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
  });

  it('has no absolute localhost or 127.0.0.1 URL in HTML, CSS, text payloads or the sitemap', () => {
    const txt = readdirSync(OUT).filter((f) => f.endsWith('.txt') || f.endsWith('.xml')).map((f) => [f, read(f)] as const);
    for (const [name, text] of [...html(), ...css(), ...txt]) expect(text, name).not.toMatch(/https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)/);
  });

  it('uses root-relative asset URLs only (no assetPrefix or basePath leaked into the HTML)', () => {
    for (const [name, text] of html()) {
      for (const m of text.matchAll(/(?:src|href)="([^"]*_next[^"]*)"/g)) expect(m[1], name).toMatch(/^\/_next\//);
    }
  });
});

describe('page head (title, meta, canonical, Open Graph, Twitter, JSON-LD)', () => {
  const headTags = () =>
    ['index.html', 'projects.html', '404.html'].flatMap((f) => {
      const h = read(f);
      const head = h.slice(h.indexOf('<head>'), h.indexOf('</head>'));
      const tags = [...head.matchAll(/<meta[^>]*>|<link[^>]*>|<title>[^<]*<\/title>|<script type="application\/ld\+json">.*?<\/script>/g)].map((m) => m[0]);
      const kept = tags.filter((t) => !/rel="preload"|rel="stylesheet"|charSet|name="viewport"|next-size-adjust/.test(t));
      return [`## ${f}`, ...kept];
    });

  // Regenerate the fixture after an intended head change:
  //   UPDATE_HEAD_TAGS=1 npx vitest run tests/unit/build-output.test.ts -t "head-tags snapshot"
  it('head-tags snapshot: every title, meta and icon/canonical link matches tests/unit/fixtures/head-tags.txt', () => {
    if (process.env.UPDATE_HEAD_TAGS) writeFileSync('tests/unit/fixtures/head-tags.txt', headTags().join('\n') + '\n');
    const expected = readFileSync('tests/unit/fixtures/head-tags.txt', 'utf8').trimEnd().split('\n');
    expect(headTags()).toEqual(expected);
  });

  it('keeps the canonical, og:url and JSON-LD of /projects on the same path', () => {
    const h = read('projects.html');
    expect(h).toContain('<link rel="canonical" href="https://wnasoni.com/projects"/>');
    expect(h).toContain('<meta property="og:url" content="https://wnasoni.com/projects"/>');
    const ld = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(h)![1]);
    expect(ld['@type']).toBe('CollectionPage');
    expect(read('index.html')).not.toContain('application/ld+json');
  });

  it('marks 404.html noindex and leaves the home page indexable', () => {
    expect(read('404.html')).toContain('<meta name="robots" content="noindex"/>');
    expect(read('index.html')).not.toContain('noindex');
  });
});
