// Minimal PDF reader for tests: no PDF tool is installed here and nothing may be installed,
// so this reads the Chromium/Skia PDFs this project produces (uncompressed object table,
// Flate streams, Type0/Identity-H fonts with a ToUnicode map, one glyph per Tj).
// It is not a general PDF parser.
import { inflateSync } from 'node:zlib';

export type Glyph = { code: number; ch: string; font: string; x: number; y: number };
export type PdfPage = { glyphs: Glyph[]; width: number; height: number; text: string };

const latin = (b: Buffer) => b.toString('latin1');

export function readObjects(buf: Buffer): Map<number, { dict: string; stream?: Buffer }> {
  const s = latin(buf);
  const out = new Map<number, { dict: string; stream?: Buffer }>();
  const re = /(?:^|[\r\n])(\d+) 0 obj([\s\S]*?)endobj/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const body = m[2];
    const si = body.indexOf('stream');
    if (si < 0) {
      out.set(Number(m[1]), { dict: body });
      continue;
    }
    const dict = body.slice(0, si);
    let start = m[0].indexOf('stream') + 6;
    const objStart = m.index + (m[0].startsWith('\n') || m[0].startsWith('\r') ? 1 : 0);
    start = objStart + m[0].slice(m[0].startsWith('\n') || m[0].startsWith('\r') ? 1 : 0).indexOf('stream') + 6;
    if (s[start] === '\r') start++;
    if (s[start] === '\n') start++;
    const len = /\/Length (\d+)/.exec(dict);
    const raw = buf.subarray(start, start + Number(len?.[1] ?? 0));
    out.set(Number(m[1]), { dict, stream: /FlateDecode/.test(dict) ? inflateSync(raw) : raw });
  }
  return out;
}

const hexToStr = (h: string) => {
  let r = '';
  for (let i = 0; i < h.length; i += 4) r += String.fromCodePoint(parseInt(h.slice(i, i + 4), 16));
  return r;
};

/** ToUnicode CMap → code → text. */
export function parseCMap(cmap: string): Map<number, string> {
  const map = new Map<number, string>();
  for (const blk of cmap.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const m of blk[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) map.set(parseInt(m[1], 16), hexToStr(m[2]));
  }
  for (const blk of cmap.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const m of blk[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      const [a, b, c] = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
      for (let i = a; i <= b; i++) map.set(i, String.fromCodePoint(c + i - a));
    }
  }
  return map;
}

type M = [number, number, number, number, number, number];
const mul = (a: M, b: M): M => [
  a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3],
  a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3],
  a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5],
];

export function readPdf(buf: Buffer) {
  const objs = readObjects(buf);
  const all = latin(buf);
  const pageObjs = [...objs.entries()].filter(([, o]) => /\/Type\s*\/Page(?![A-Za-z])/.test(o.dict));
  const fonts = new Map<string, { base: string; cmap: Map<number, string> }>(); // resource name → font
  const fontByObj = new Map<number, { base: string; cmap: Map<number, string> }>();
  for (const [n, o] of objs) {
    if (!/\/Subtype\s*\/Type0/.test(o.dict)) continue;
    const base = /\/BaseFont\s*\/(\S+)/.exec(o.dict)?.[1] ?? '';
    const tu = /\/ToUnicode (\d+) 0 R/.exec(o.dict);
    const cm = tu ? objs.get(Number(tu[1]))?.stream : undefined;
    fontByObj.set(n, { base, cmap: cm ? parseCMap(latin(cm)) : new Map() });
  }
  const pages: PdfPage[] = pageObjs.map(([, po]) => {
    const fontRes = /\/Font\s*<<([^>]*)>>/.exec(po.dict)?.[1] ?? '';
    for (const m of fontRes.matchAll(/\/(\w+) (\d+) 0 R/g)) {
      const f = fontByObj.get(Number(m[2]));
      if (f) fonts.set(m[1], f);
    }
    const mb = /\/MediaBox\s*\[([^\]]*)\]/.exec(po.dict)![1].trim().split(/\s+/).map(Number);
    const contents = /\/Contents (\d+) 0 R/.exec(po.dict);
    const stream = contents ? latin(objs.get(Number(contents[1]))?.stream ?? Buffer.alloc(0)) : '';
    return { ...parseContent(stream, fonts), width: mb[2], height: mb[3] };
  });
  return { objs, pages, fonts: [...fontByObj.values()], raw: all };
}

function parseContent(stream: string, fonts: Map<string, { base: string; cmap: Map<number, string> }>) {
  const glyphs: Glyph[] = [];
  let ctm: M = [1, 0, 0, 1, 0, 0];
  const stack: M[] = [];
  let tm: M = [1, 0, 0, 1, 0, 0];
  let font = '';
  let text = '';
  const emit = (hex: string) => {
    for (let i = 0; i < hex.length; i += 4) {
      const code = parseInt(hex.slice(i, i + 4), 16);
      const f = fonts.get(font);
      const ch = f?.cmap.get(code) ?? '\uFFFD';
      const p = mul([0, 0, 0, 0, tm[4], tm[5]] as M, ctm);
      glyphs.push({ code, ch, font: f?.base ?? font, x: p[4], y: p[5] });
      text += ch;
    }
  };
  for (const raw of stream.split(/\r?\n/)) {
    const line = raw.trim();
    let m: RegExpExecArray | null;
    if (line === 'q') stack.push(ctm);
    else if (line === 'Q') ctm = stack.pop() ?? ctm;
    else if ((m = /^(\S+) (\S+) (\S+) (\S+) (\S+) (\S+) cm$/.exec(line))) ctm = mul(m.slice(1, 7).map(Number) as M, ctm);
    else if (line === 'BT') {
      tm = [1, 0, 0, 1, 0, 0];
      text += '\n';
    } else if ((m = /^(\S+) (\S+) (\S+) (\S+) (\S+) (\S+) Tm$/.exec(line))) tm = m.slice(1, 7).map(Number) as M;
    else if ((m = /^\/(\w+) \S+ Tf$/.exec(line))) font = m[1];
    else {
      const td = /^(\S+) (\S+) Td(?: <([0-9A-Fa-f]+)> Tj)?$/.exec(line);
      if (td) {
        tm = mul([1, 0, 0, 1, Number(td[1]), Number(td[2])], tm);
        if (td[3]) emit(td[3]);
      } else if ((m = /^<([0-9A-Fa-f]+)> Tj$/.exec(line))) emit(m[1]);
      else if ((m = /^\[(.*)\] TJ$/.exec(line))) for (const h of m[1].matchAll(/<([0-9A-Fa-f]+)>/g)) emit(h[1]);
    }
  }
  return { glyphs, text: text.replace(/[ \t]+/g, ' ') };
}

const ENTITIES: Record<string, string> = {
  nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", mdash: '\u2014', ndash: '\u2013', middot: '\u00b7',
  bull: '\u2022', hellip: '\u2026', lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d',
  copy: '\u00a9', reg: '\u00ae', times: '\u00d7', rarr: '\u2192', larr: '\u2190', eacute: '\u00e9', egrave: '\u00e8',
  aacute: '\u00e1', iacute: '\u00ed', oacute: '\u00f3', uacute: '\u00fa', ntilde: '\u00f1', ccedil: '\u00e7',
};

/** Visible text of cv.html (no tags, scripts or styles; entities decoded, an unknown one throws). */
export function htmlText(html: string): string {
  return html
    .replace(/<head[\s\S]*?<\/head>/i, ' ')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (all, name: string) => {
      if (name[0] === '#') return String.fromCodePoint(name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
      const ch = ENTITIES[name];
      if (ch === undefined) throw new Error(`Unknown HTML entity ${all} in htmlText: add it to ENTITIES in tests/unit/helpers/pdf.ts`);
      return ch;
    });
}
