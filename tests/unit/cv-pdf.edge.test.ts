// Tester edge cases for the CV (PM decision 2026-12-21, commits b816cc5 and ffa096e): the PDF
// the site serves must say the same as cv.html and the site (8 years, 10+ production systems,
// 8 countries), be a sound 2-page Carlito PDF with real text, and not leak local paths.
// No PDF tool is installed, so tests/unit/helpers/pdf.ts reads the Chromium/Skia PDF itself.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import bioJson from '@/data/bio.json';
import { parseBio } from '@/lib/content';
import { htmlText, readPdf } from './helpers/pdf';

const PDF = 'public/cv/William-Nasoni-CV.pdf';
const HTML = 'cv-source/cv.html';
// Child-process limits, and the Vitest timeouts of the tests that spawn them (limit plus headroom).
const GUARD_LIMIT = 60_000;
const REGEN_LIMIT = 90_000;
const GUARD_TEST = GUARD_LIMIT + 15_000;
const REGEN_TEST = REGEN_LIMIT + 15_000;
const bio = parseBio(bioJson);
const buf = readFileSync(PDF);
const pdf = readPdf(buf);
const html = readFileSync(HTML, 'utf8');
const pdfText = (pages = pdf.pages) =>
  pages.map((p) => p.text).join('\n').normalize('NFKC');
const words = (s: string) => s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}+]+/gu) ?? [];
const flat = (s: string) => s.replace(/-\n/g, '-').replace(/\s+/g, ' ');

describe('CV PDF and the site agree', () => {
  const fact = (label: RegExp) => bio.facts.find((f) => label.test(f.label))!.value;

  it('the PDF text says what bio.json says: 8 years embedded, 10+ production systems across 8 countries', () => {
    const t = flat(pdfText());
    expect(t).toContain(`${fact(/years/)} years embedded with clients`);
    expect(t).toContain(`${fact(/production systems/)} production systems across ${fact(/countries/)} countries`);
    expect(fact(/years/) + fact(/production systems/) + fact(/countries/)).toBe('810+8');
  });

  it('neither cv.html nor the text extracted from the PDF says 7 years, 6 countries or six countries', () => {
    for (const [name, t] of [['cv.html', flat(htmlText(html))], ['pdf', flat(pdfText())]] as const) {
      expect(t, name).not.toMatch(/\b(7|seven)\s+years\b/i);
      expect(t, name).not.toMatch(/\b(6|six)\s+countries\b/i);
      expect(t, name).not.toMatch(/PLACEHOLDER/);
    }
  });

  it('the PDF text matches the words of cv.html in order (catches a stale PDF even if pdf-source.sha256 was bumped by hand, and cut-off text)', () => {
    const want = words(flat(htmlText(html)));
    const have = words(flat(pdfText()));
    expect(have.length).toBeGreaterThan(300);
    expect(have.join(' ')).toBe(want.join(' '));
  });
});

describe('CV PDF is sound', () => {
  it('is a well-formed PDF: header, %%EOF, a startxref that points at an xref table, and no dangling references', () => {
    const s = buf.toString('latin1');
    expect(s.startsWith('%PDF-')).toBe(true);
    expect(s.trimEnd().endsWith('%%EOF')).toBe(true);
    const off = Number(/startxref\s+(\d+)/.exec(s)?.[1]);
    expect(s.slice(off, off + 4)).toBe('xref');
    for (const m of s.matchAll(/(\d+) 0 R/g)) expect(pdf.objs.has(Number(m[1])), `object ${m[1]} exists`).toBe(true);
  });

  it('has exactly 2 pages (page objects, the /Count and the page tree agree), both A4', () => {
    expect(pdf.pages).toHaveLength(2);
    expect(/\/Type\s*\/Pages[^>]*\/Count (\d+)/.exec(pdf.raw)?.[1]).toBe('2');
    for (const p of pdf.pages) {
      expect(p.width).toBeCloseTo(595.92, 1);
      expect(p.height).toBeCloseTo(842.88, 1);
    }
  });

  it('has selectable text on both pages (not images): hundreds of glyphs, each mapped to Unicode', () => {
    for (const p of pdf.pages) expect(p.glyphs.length).toBeGreaterThan(1500);
    expect(buf.toString('latin1')).not.toMatch(/\/Subtype\s*\/Image/);
    expect(pdf.pages[0].text).toContain('WILLIAM NASONI');
  });

  it('has no missing glyphs: no .notdef (glyph 0) and no glyph without a ToUnicode mapping', () => {
    for (const g of pdf.pages.flatMap((p) => p.glyphs)) {
      expect(g.code, `glyph 0 (.notdef) in ${g.font}`).not.toBe(0);
      expect(g.ch, `glyph ${g.code} in ${g.font} has no Unicode mapping`).not.toBe('\uFFFD');
    }
  });

  it('every font used is Carlito (no fallback font took over a character), and each is embedded', () => {
    const used = new Set(pdf.pages.flatMap((p) => p.glyphs.map((g) => g.font)));
    expect(used.size).toBeGreaterThan(0);
    for (const f of used) expect(f, 'font in use').toMatch(/^[A-Z]{6}\+Carlito-(Regular|Bold|Italic|BoldItalic)$/);
    const names = [...pdf.raw.matchAll(/\/BaseFont\s*\/(\S+)/g)].map((m) => m[1]);
    for (const n of names) expect(n).toMatch(/Carlito/);
    expect(pdf.raw.match(/\/FontFile2 \d+ 0 R/g)?.length ?? 0, 'embedded font programs').toBeGreaterThanOrEqual(used.size);
  });

  it('no text starts outside the print margins (13 mm top/bottom, 14 mm left/right), so nothing is clipped off a page edge', () => {
    const mm = 72 / 25.4;
    for (const [i, p] of pdf.pages.entries()) {
      for (const g of p.glyphs) {
        expect(g.x, `page ${i + 1} x`).toBeGreaterThanOrEqual(14 * mm - 1);
        expect(g.x, `page ${i + 1} x`).toBeLessThanOrEqual(p.width - 14 * mm + 1);
        expect(g.y, `page ${i + 1} y`).toBeLessThanOrEqual(p.height - 13 * mm + 1);
        expect(g.y, `page ${i + 1} y`).toBeGreaterThanOrEqual(13 * mm - 1);
      }
    }
  });
});

describe('CV PDF metadata leaks nothing local', () => {
  // The Info dictionary, the XMP packet (if any), and every decompressed stream, as latin1 and as the
  // UTF-16 hex strings PDF uses for non-ASCII titles.
  const hexStrings = [...buf.toString('latin1').matchAll(/<(FEFF[0-9A-Fa-f]+)>/g)].map((m) =>
    Buffer.from(m[1].slice(4), 'hex').swap16().toString('utf16le'),
  );
  const haystacks = [buf.toString('latin1'), ...hexStrings, ...[...pdf.objs.values()].map((o) => (o.stream ?? Buffer.alloc(0)).toString('latin1'))];

  it('has no home directory, username, file:// URL, temp path or worktree name anywhere in the file', () => {
    for (const h of haystacks) {
      expect(h).not.toMatch(/\/home\/|\/Users\/|[A-Z]:\\\\?Users|file:\/\/|\/tmp\/|\/var\/folders|portifolio|\btama\b|node_modules|\.cache\/ms-playwright/);
    }
  });

  it('the Info dictionary holds only the title, Chromium as creator and Skia as producer, and the dates are UTC', () => {
    const info = /\/Title[\s\S]*?>>/.exec(pdf.raw)![0];
    const keys = info.replace(/\([^)]*\)/g, '()').replace(/<[0-9A-Fa-f]+>/g, '<>');
    expect([...keys.matchAll(/\/(\w+)/g)].map((m) => m[1]).sort()).toEqual(['CreationDate', 'Creator', 'ModDate', 'Producer', 'Title']);
    expect(hexStrings.some((h) => /William Nasoni . CV/.test(h)), 'title decodes to "William Nasoni — CV"').toBe(true);
    expect(info).not.toMatch(/\/(Author|Subject|Keywords)/);
    expect(info).toMatch(/\/CreationDate \(D:\d{14}\+00'00'\)/);
  });
});

describe('CV PDF links', () => {
  // cv.html has no <a> elements today, so the PDF has no link annotations either. If links are
  // added to the HTML they must survive into the PDF and each must be a well-formed target.
  it('every <a href> in cv.html is a link annotation in the PDF, and every annotation URI is a valid https:// or mailto: target', () => {
    const hrefs = [...html.matchAll(/<a\s[^>]*href="([^"]+)"/gi)].map((m) => m[1]);
    const uris = [...pdf.raw.matchAll(/\/URI\s*\(([^)]*)\)/g)].map((m) => m[1]);
    expect(uris.sort()).toEqual(hrefs.sort());
    for (const u of uris) expect(u).toMatch(/^(https:\/\/[^\s/]+\.[^\s/]+|mailto:[^\s@]+@[^\s@]+)/);
    expect((pdf.raw.match(/\/Subtype\s*\/Link/g) ?? []).length).toBe(hrefs.length);
  });
});

describe('the source-hash guard (cv-source/pdf-source.sha256)', () => {
  const dirs: string[] = [];
  afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

  it('the hash file is one lowercase SHA-256 plus a newline and matches cv.html', () => {
    const f = readFileSync('cv-source/pdf-source.sha256', 'utf8');
    expect(f).toMatch(/^[0-9a-f]{64}\n$/);
    expect(f.trim()).toBe(createHash('sha256').update(readFileSync(HTML)).digest('hex'));
  });

  /** Run the developer's cv-source.test.ts on a private copy of the CV files, with cv.html optionally changed. */
  function guardRun(mutate: (dir: string) => void) {
    const dir = mkdtempSync(join(tmpdir(), 'cv-guard-'));
    dirs.push(dir);
    for (const f of [HTML, 'cv-source/pdf-source.sha256', PDF, 'tests/unit/cv-source.test.ts']) {
      mkdirSync(join(dir, f, '..'), { recursive: true });
      cpSync(f, join(dir, f));
    }
    symlinkSync(join(process.cwd(), 'node_modules'), join(dir, 'node_modules'));
    writeFileSync(join(dir, 'vitest.config.mjs'), 'export default {};\n');
    mutate(dir);
    const env = { ...process.env };
    for (const k of Object.keys(env)) if (/^VITEST/.test(k)) delete env[k];
    // A normal terminal makes the nested Vitest print colour codes, which break the output matches below.
    delete env.FORCE_COLOR;
    env.NO_COLOR = '1';
    const r = spawnSync(process.execPath, [join(process.cwd(), 'node_modules/vitest/vitest.mjs'), 'run', '--root', dir, '--config', join(dir, 'vitest.config.mjs')], {
      cwd: dir,
      env,
      encoding: 'utf8',
      timeout: GUARD_LIMIT,
    });
    return { status: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
  }

  it('control: an untouched copy of the CV files passes the developer\'s guard test', () => {
    const r = guardRun(() => {});
    expect(r.out).toMatch(/Tests\s+\d+ passed/);
    expect(r.status).toBe(0);
  }, GUARD_TEST);

  it('FAILS when cv.html changes (even by one trailing space) and the PDF is not regenerated', () => {
    const r = guardRun((d) => writeFileSync(join(d, HTML), readFileSync(join(d, HTML), 'utf8') + ' '));
    expect(r.status).not.toBe(0);
    expect(r.out).toMatch(/generated from the current cv\.html/);
  }, GUARD_TEST);

  it('FAILS when the summary figures change back to 7 years / 6 countries and the PDF is not regenerated', () => {
    const r = guardRun((d) =>
      writeFileSync(join(d, HTML), readFileSync(join(d, HTML), 'utf8').replace('8 years embedded', '7 years embedded').replace('across 8 countries', 'across 6 countries')),
    );
    expect(r.status).not.toBe(0);
    expect(r.out).toMatch(/Tests\s+\d+ failed/);
  }, GUARD_TEST);

  it('FAILS when the PDF is not 2 pages (a third page appended)', () => {
    const r = guardRun((d) => {
      const f = join(d, PDF);
      writeFileSync(f, Buffer.concat([readFileSync(f), Buffer.from('\n1 0 obj\n<</Type /Page>>\nendobj\n')]));
    });
    expect(r.status).not.toBe(0);
    expect(r.out).toMatch(/exactly 2 pages/);
  }, GUARD_TEST);
});

describe('cv-source/regenerate.cjs on a scratch copy (the committed PDF and hash are never written)', () => {
  // The script picks its own browser: CHROME_PATH, PW_CHROMIUM, a cached headless shell, then Playwright's default.
  // Only a headless shell is allowed (PDF Creator "Chromium"); full Chrome is refused.
  const cache = join(process.env.HOME ?? '', '.cache/ms-playwright');
  const shell = existsSync(cache)
    ? readdirSync(cache).filter((d) => /^chromium_headless_shell-\d+$/.test(d)).map((d) => join(cache, d, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(existsSync)
    : undefined;
  const fullChrome = existsSync(cache)
    ? readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).map((d) => join(cache, d, 'chrome-linux64/chrome')).find(existsSync)
    : undefined;
  const carlito = existsSync('/usr/share/fonts/truetype/crosextra/Carlito-Regular.ttf');
  // Created on first use, so a skipped run leaves no folder behind; removed afterwards.
  let scratch: string | undefined;
  afterAll(() => {
    if (scratch) rmSync(scratch, { recursive: true, force: true });
  });

  const scratchDir = () => (scratch ??= mkdtempSync(join(tmpdir(), 'cv-regen-')));

  function regen(extraEnv: Record<string, string>) {
    const dir = scratchDir();
    mkdirSync(join(dir, 'cv-source'), { recursive: true });
    mkdirSync(join(dir, 'public/cv'), { recursive: true });
    cpSync('cv-source/regenerate.cjs', join(dir, 'cv-source/regenerate.cjs'));
    cpSync(HTML, join(dir, 'cv-source/cv.html'));
    if (!existsSync(join(dir, 'node_modules'))) symlinkSync(join(process.cwd(), 'node_modules'), join(dir, 'node_modules'));
    const env = { ...process.env, ...extraEnv };
    for (const k of ['CHROME_PATH', 'PW_CHROMIUM']) if (!(k in extraEnv)) delete env[k];
    return spawnSync(process.execPath, [join(dir, 'cv-source/regenerate.cjs')], { cwd: dir, env, encoding: 'utf8', timeout: REGEN_LIMIT });
  }

  it.skipIf(!shell || !carlito)('with no browser variable set, finds the cached headless shell and writes a 2-page Carlito PDF whose text matches cv.html, and the same hash as the committed pdf-source.sha256', () => {
    const before = createHash('sha256').update(buf).digest('hex');
    const r = regen({});
    expect(r.status, r.stderr).toBe(0);
    const out = readPdf(readFileSync(join(scratchDir(), 'public/cv/William-Nasoni-CV.pdf')));
    expect(out.pages).toHaveLength(2);
    expect(out.raw).toMatch(/\/Creator \(Chromium\)/);
    expect(out.raw).toMatch(/\/BaseFont \/[A-Z]{6}\+Carlito/);
    expect(out.raw).not.toMatch(/DejaVu/);
    expect(words(flat(out.pages.map((p) => p.text).join('\n'))).join(' ')).toBe(words(flat(htmlText(html))).join(' '));
    expect(readFileSync(join(scratchDir(), 'cv-source/pdf-source.sha256'), 'utf8')).toBe(readFileSync('cv-source/pdf-source.sha256', 'utf8'));
    expect(createHash('sha256').update(readFileSync(PDF)).digest('hex'), 'committed PDF untouched').toBe(before);
  }, REGEN_TEST);

  it.skipIf(!shell || !carlito)('PW_CHROMIUM is honoured', () => {
    const r = regen({ PW_CHROMIUM: shell! });
    expect(r.status, r.stderr).toBe(0);
  }, REGEN_TEST);

  it.skipIf(!fullChrome || !carlito)('refuses full Chrome (its Creator is a user-agent string) and writes nothing', () => {
    rmSync(join(scratchDir(), 'public'), { recursive: true, force: true });
    mkdirSync(join(scratchDir(), 'public/cv'), { recursive: true });
    const r = regen({ CHROME_PATH: fullChrome! });
    expect(r.status).not.toBe(0);
    expect(r.stderr).toMatch(/Creator .* not "Chromium"/);
    expect(existsSync(join(scratchDir(), 'public/cv/William-Nasoni-CV.pdf'))).toBe(false);
  }, REGEN_TEST);
});
