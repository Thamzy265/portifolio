import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { toolAvailable } from './support/tools';

// Codec-level lock for the avatar clips (ffprobe). The "PM-safe" set is what every phone
// decodes in hardware: H.264, High profile at most, level <= 4.0, 4:2:0 8-bit.
// Where ffprobe is not installed these are skipped with a visible warning, or fail when CI
// is set (see support/tools.ts); the size/audio/faststart guards in avatar-clips.test.ts
// need no tools.
const DIR = join(process.cwd(), 'public', 'avatar');
const CLIPS = ['sleep', 'wake', 'idle', 'talk', 'present'];
const hasFfprobe = toolAvailable('ffprobe');

interface Stream {
  codec_type: string;
  codec_name: string;
  profile: string;
  level: number;
  pix_fmt: string;
  width: number;
  height: number;
  r_frame_rate: string;
  nb_frames: string;
}

function probe(name: string): { streams: Stream[]; duration: number } {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', join(DIR, `${name}.mp4`)],
    { encoding: 'utf8' },
  );
  const j = JSON.parse(out) as { streams: Stream[]; format: { duration: string } };
  return { streams: j.streams, duration: Number(j.format.duration) };
}

describe.skipIf(!hasFfprobe)('avatar clips codec (ffprobe)', () => {
  it.each(CLIPS)('%s.mp4 is one H.264 High <= 4.0 yuv420p 960x540 24 fps stream of 240 frames', (name) => {
    const { streams, duration } = probe(name);
    expect(streams.map((s) => s.codec_type)).toEqual(['video']); // no audio, no data tracks
    const v = streams[0];
    expect(v.codec_name).toBe('h264');
    expect(v.profile).toBe('High');
    expect(v.level).toBeLessThanOrEqual(40); // 4.0; ffprobe reports level * 10
    expect(v.pix_fmt).toBe('yuv420p');
    expect([v.width, v.height]).toEqual([960, 540]);
    expect(v.r_frame_rate).toBe('24/1');
    expect(Number(v.nb_frames)).toBe(240);
    expect(duration).toBeCloseTo(10, 2);
  });

  it('every clip has the same geometry and length, so crossfades never resize the avatar', () => {
    const all = CLIPS.map((c) => probe(c));
    expect(new Set(all.map((p) => `${p.streams[0].width}x${p.streams[0].height}`)).size).toBe(1);
    expect(new Set(all.map((p) => p.streams[0].nb_frames)).size).toBe(1);
  });
});

// Numeric literals in the source (decimals, `_` separators, exponents), ignoring digits that
// are part of an identifier (`v0`, `vids[1 - front]` has a plain 1) or a member name.
const NUMBER = /(?<![\w$.])\d[\d_]*(?:\.\d[\d_]*)?(?:e[+-]?\d+)?(?![\w$])/gi;
const CLIP_SECONDS = [9.4, 10.1] as const; // the clips are 10.000 s; the old ones 10.027 s
const CLIP_MS = [9400, 10100] as const;

/** Literals that look like a hard-coded clip length: ~10 s or ~10 000 ms, or `.duration`. */
function clipLengthLiterals(code: string): string[] {
  const hits = (code.match(NUMBER) ?? []).filter((lit) => {
    const n = Number(lit.replace(/_/g, ''));
    return (n >= CLIP_SECONDS[0] && n <= CLIP_SECONDS[1]) || (n >= CLIP_MS[0] && n <= CLIP_MS[1]);
  });
  if (/\.duration\b/.test(code)) hits.push('.duration');
  return hits;
}

describe('clipLengthLiterals (the guard below)', () => {
  it.each([
    ['10', ['10']],
    ['10.0', ['10.0']],
    ['10.027', ['10.027']],
    ['10.03', ['10.03']],
    ['9.4', ['9.4']],
    ['10000', ['10000']],
    ['10_000', ['10_000']],
    ['9_400', ['9_400']],
    ['10100', ['10100']],
    ['1e4', ['1e4']],
    ['10 * 1000', ['10']],
    ['10.027 * 1000', ['10.027']],
    ['setTimeout(cb, 10_027)', ['10_027']],
    ['clip.duration', ['.duration']],
    ['const t = el.duration - 0.6', ['.duration']],
  ])('flags %s', (code, expected) => {
    expect(clipLengthLiterals(code)).toEqual(expected);
  });

  it.each([
    '100',
    '1000',
    '2100',
    '60_000',
    '8000',
    '1600',
    '500',
    '9399',
    '10101',
    '11',
    '100.5',
    '1.10',
    '360',
    'const v0 = vids[1 - front]',
    'a10 + b_10 + x10_000',
    'el.v10',
    'duration', // a bare word is not the property
    'const clipDuration = 3',
  ])('does not flag %s', (code) => {
    expect(clipLengthLiterals(code)).toEqual([]);
  });
});

describe('avatar timing does not depend on clip length', () => {
  // The clips went from ~10.027 s to 10.000 s. Nothing may hard-code a clip duration:
  // the state machine moves on the video's own "ended" event (or the 1.6 s fallback).
  it.each(['lib/avatar.ts', 'components/Avatar.tsx'])('%s has no clip-length constant', (file) => {
    const src = readFileSync(join(process.cwd(), file), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '')
      .replace(/\*\s*10\)\.toFixed\(2\)\}deg/g, ''); // the pointer tilt's 10 degrees (--rx) is not a time
    expect(clipLengthLiterals(src)).toEqual([]);
  });
});
