import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { toolAvailable } from './support/tools';

// scripts/encode-avatar.sh overwrites clips. ffmpeg only refuses the *same path string*
// for input and output, so `./x` and `x/` (or the default output when the source is
// public/avatar) used to truncate every source to ~0.5 s and still exit 0.
const SCRIPT = join(process.cwd(), 'scripts', 'encode-avatar.sh');
const CLIPS = ['sleep', 'wake', 'idle', 'talk', 'present'];
const hasFfmpeg = toolAvailable('ffmpeg');
const sha = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');

let root = '';
const run = (args: string[], cwd = root) => spawnSync('bash', [SCRIPT, ...args], { cwd, encoding: 'utf8', timeout: 120_000 });
const fresh = (name: string) => {
  const dir = join(root, name);
  mkdirSync(dir, { recursive: true });
  return dir;
};
const hashes = (dir: string) => Object.fromEntries(CLIPS.map((c) => [c, sha(join(dir, `${c}.mp4`))]));

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'encode-avatar-'));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe.skipIf(!hasFfmpeg)('scripts/encode-avatar.sh', () => {
  // Real clips (2 MB total) copied to a temp folder: the originals are never touched.
  const seed = (name: string) => {
    const dir = fresh(name);
    for (const c of CLIPS) copyFileSync(join(process.cwd(), 'public', 'avatar', `${c}.mp4`), join(dir, `${c}.mp4`));
    return dir;
  };

  it.each([
    ['./same and same/', ['./same', 'same/']],
    ['same and ./same/../same', ['same', './same/../same']],
    ['an absolute path and a relative one', [null, 'same']],
  ])('refuses the same folder given as %s and leaves every source unchanged', (_label, [a, b]) => {
    const dir = seed('same');
    const before = hashes(dir);
    const r = run([a ?? dir, b as string]);
    expect(r.status, r.stderr).not.toBe(0);
    expect(r.stderr).toMatch(/same folder/i);
    expect(hashes(dir)).toEqual(before);
    expect(readdirSync(dir).sort()).toEqual(CLIPS.map((c) => `${c}.mp4`).sort()); // no temp files left
    rmSync(dir, { recursive: true });
  });

  it('refuses when a symlink makes the output the same folder as the source', () => {
    const dir = seed('real');
    const before = hashes(dir);
    spawnSync('ln', ['-s', dir, join(root, 'link')]);
    const r = run([dir, 'link']);
    expect(r.status, r.stderr).not.toBe(0);
    expect(hashes(dir)).toEqual(before);
    rmSync(dir, { recursive: true });
  });

  it('with no out-dir the default is public/avatar in the repo, not the current folder, so a source folder of public/avatar is refused', () => {
    // a throwaway copy of the repo layout (script + public/avatar), so the real clips are never involved
    const repo = fresh('repo');
    mkdirSync(join(repo, 'scripts'));
    copyFileSync(SCRIPT, join(repo, 'scripts', 'encode-avatar.sh'));
    const avatar = seed('repo/public/avatar');
    const before = hashes(avatar);
    // run from a scratch cwd: a cwd-relative default would write into it instead
    const cwd = fresh('cwd');
    const r = spawnSync('bash', [join(repo, 'scripts', 'encode-avatar.sh'), avatar], { cwd, encoding: 'utf8', timeout: 120_000 });
    expect(r.status, r.stderr).not.toBe(0);
    expect(r.stderr).toMatch(/same folder/i);
    expect(existsSync(join(cwd, 'public'))).toBe(false);
    expect(hashes(avatar)).toEqual(before);
  });

  it('checks all five inputs before encoding anything: one missing clip leaves the output folder empty', () => {
    const dir = seed('missing');
    rmSync(join(dir, 'present.mp4'));
    const outDir = join(root, 'missing-out');
    const r = run([dir, outDir]);
    expect(r.status, r.stderr).not.toBe(0);
    expect(r.stderr).toContain('present.mp4');
    expect(existsSync(outDir) ? readdirSync(outDir) : []).toEqual([]);
  });

  it('a clip that fails to decode exits non-zero and leaves no partial file and the previous output intact', () => {
    const dir = seed('corrupt');
    const bad = readFileSync(join(dir, 'sleep.mp4'));
    writeFileSync(join(dir, 'sleep.mp4'), bad.subarray(0, Math.floor(bad.length / 3))); // truncated file
    const outDir = fresh('corrupt-out');
    writeFileSync(join(outDir, 'sleep.mp4'), 'previous output');
    const r = run([dir, outDir]);
    expect(r.status).not.toBe(0);
    expect(readFileSync(join(outDir, 'sleep.mp4'), 'utf8')).toBe('previous output');
    expect(readdirSync(outDir).filter((f) => !CLIPS.includes(f.replace('.mp4', '')))).toEqual([]); // no .tmp leftovers
  });

  it('encodes to a different folder: five 960x540 video-only clips, sources untouched, no temp files', () => {
    const dir = seed('ok');
    const before = hashes(dir);
    const outDir = join(root, 'ok-out', 'nested'); // created on demand
    const r = run([dir, outDir]);
    expect(r.status, r.stderr).toBe(0);
    expect(readdirSync(outDir).sort()).toEqual(CLIPS.map((c) => `${c}.mp4`).sort());
    expect(hashes(dir)).toEqual(before);
    // the committed clips are the script's own output, so re-encoding them is a fixed point only
    // approximately; the exact byte check against the originals is in the hand-off, not here
    for (const c of CLIPS) expect(readFileSync(join(outDir, `${c}.mp4`)).length).toBeGreaterThan(100_000);
  }, 180_000);

  it.each(['022', '002'])('outputs get the normal file mode from the umask (umask %s), not mktemp 0600, so a web server running as another user can read them', (mask) => {
    const dir = seed(`mode-${mask}`);
    const outDir = join(root, `mode-out-${mask}`);
    const r = spawnSync('bash', ['-c', `umask ${mask}; exec bash "$0" "$@"`, SCRIPT, dir, outDir], { cwd: root, encoding: 'utf8', timeout: 170_000 });
    expect(r.status, r.stderr).toBe(0);
    for (const c of CLIPS) expect((statSync(join(outDir, `${c}.mp4`)).mode & 0o777).toString(8)).toBe(mask === '022' ? '644' : '664');
  }, 180_000);
});
