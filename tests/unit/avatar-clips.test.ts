import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Guards the avatar clips against a heavy re-export. Regenerate with scripts/encode-avatar.sh.
const DIR = join(process.cwd(), 'public', 'avatar');
const CLIPS = ['sleep', 'wake', 'idle', 'talk', 'present'];
const MAX_CLIP = 700 * 1024;
const MAX_TOTAL = 3 * 1024 * 1024;

/** Handler types ('vide', 'soun', ...) of every track: the 4 bytes 12 after each 'hdlr' tag. */
function handlers(buf: Buffer): string[] {
  const out: string[] = [];
  for (let i = buf.indexOf('hdlr'); i >= 0; i = buf.indexOf('hdlr', i + 4)) {
    out.push(buf.toString('latin1', i + 12, i + 16));
  }
  return out;
}

/** Top-level box names in order, for the faststart check. */
function topLevel(buf: Buffer): string[] {
  const names: string[] = [];
  for (let o = 0; o + 8 <= buf.length; ) {
    names.push(buf.toString('latin1', o + 4, o + 8));
    const size = buf.readUInt32BE(o);
    if (size < 8) break;
    o += size;
  }
  return names;
}

describe('avatar clips', () => {
  it('has exactly the five state clips', () => {
    const mp4 = readdirSync(DIR).filter((f) => f.endsWith('.mp4')).sort();
    expect(mp4).toEqual(CLIPS.map((c) => `${c}.mp4`).sort());
  });

  it.each(CLIPS)('%s.mp4 is small, video-only and faststart', (name) => {
    const file = join(DIR, `${name}.mp4`);
    expect(statSync(file).size).toBeLessThanOrEqual(MAX_CLIP);
    const buf = readFileSync(file);
    const kinds = handlers(buf); // 'mdir' is the metadata box, not a track
    expect(kinds).toContain('vide');
    expect(kinds).not.toContain('soun'); // no audio track: the avatar is always muted
    const boxes = topLevel(buf);
    expect(boxes.indexOf('moov')).toBeGreaterThanOrEqual(0);
    expect(boxes.indexOf('moov')).toBeLessThan(boxes.indexOf('mdat')); // plays before it has all downloaded
  });

  it('keeps the total under the budget', () => {
    const total = CLIPS.reduce((n, c) => n + statSync(join(DIR, `${c}.mp4`)).size, 0);
    expect(total).toBeLessThanOrEqual(MAX_TOTAL);
  });
});
