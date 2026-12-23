// scripts/serve-out.mjs serves the static export to the e2e tests. Bad input must
// get an HTTP error, never crash the server, and ranges must follow RFC 9110.
import { spawn, type ChildProcess } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const BODY = 'abcdefghijklmnopqrst'; // 20 bytes
let dir = '';
let server: ChildProcess;
let base = '';

const freePort = () =>
  new Promise<number>((resolve) => {
    const s = createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address() as { port: number };
      s.close(() => resolve(port));
    });
  });

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'serve-out-'));
  writeFileSync(join(dir, 'clip.txt'), BODY);
  writeFileSync(join(dir, '404.html'), '<h1>custom 404</h1>');
  writeFileSync(join(dir, 'Page.html'), 'page');
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, ['scripts/serve-out.mjs', String(port)], { env: { ...process.env, SERVE_ROOT: dir }, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise<void>((resolve, reject) => {
    server.stdout!.on('data', (d) => String(d).includes('Serving') && resolve());
    server.on('exit', (code) => reject(new Error(`server exited ${code}`)));
  });
});

afterAll(() => {
  server?.kill();
  rmSync(dir, { recursive: true, force: true });
});

const get = (path: string, headers: Record<string, string> = {}) => fetch(base + path, { headers });

describe('scripts/serve-out.mjs (F13)', () => {
  it('answers unknown paths with 404.html and status 404, like Netlify', async () => {
    for (const p of ['/nope', '/a/b/c']) {
      const r = await get(p);
      expect(r.status, p).toBe(404);
      expect(r.headers.get('content-type'), p).toMatch(/text\/html/);
      expect(await r.text(), p).toBe('<h1>custom 404</h1>');
    }
  });

  it('matches file names case-sensitively on any filesystem', async () => {
    expect((await get('/Page')).status).toBe(200);
    expect((await get('/page')).status).toBe(404);
    expect((await get('/PAGE.html')).status).toBe(404);
  });

  it('answers 400 to a malformed percent-encoding and keeps serving', async () => {
    expect((await get('/%E0%A4%A')).status).toBe(400);
    expect((await get('/%')).status).toBe(400);
    const ok = await get('/clip.txt');
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe(BODY);
  });

  it('serves a suffix range (bytes=-5) as the last 5 bytes', async () => {
    const r = await get('/clip.txt', { range: 'bytes=-5' });
    expect(r.status).toBe(206);
    expect(r.headers.get('content-range')).toBe('bytes 15-19/20');
    expect(await r.text()).toBe('pqrst');
  });

  it('clamps a suffix longer than the file to the whole file', async () => {
    const r = await get('/clip.txt', { range: 'bytes=-500' });
    expect(r.status).toBe(206);
    expect(r.headers.get('content-range')).toBe('bytes 0-19/20');
    expect(await r.text()).toBe(BODY);
  });

  it('clamps an end past the file and serves open-ended ranges', async () => {
    const a = await get('/clip.txt', { range: 'bytes=10-9999' });
    expect(a.status).toBe(206);
    expect(a.headers.get('content-range')).toBe('bytes 10-19/20');
    expect(await a.text()).toBe('klmnopqrst');
    const b = await get('/clip.txt', { range: 'bytes=0-4' });
    expect(await b.text()).toBe('abcde');
  });

  it('answers 416 to a range that starts past the end', async () => {
    const r = await get('/clip.txt', { range: 'bytes=50-' });
    expect(r.status).toBe(416);
    expect(r.headers.get('content-range')).toBe('bytes */20');
  });
});

describe('scripts/serve-out.mjs default root (cleanup)', () => {
  it('serves out/ next to the script even when the path has a space in it', async () => {
    const root = mkdtempSync(join(tmpdir(), 'serve out '));
    try {
      mkdirSync(join(root, 'scripts'));
      mkdirSync(join(root, 'out'));
      copyFileSync('scripts/serve-out.mjs', join(root, 'scripts', 'serve-out.mjs'));
      writeFileSync(join(root, 'out', 'index.html'), 'home');
      const port = await freePort();
      const env = { ...process.env };
      delete env.SERVE_ROOT;
      const child = spawn(process.execPath, [join(root, 'scripts', 'serve-out.mjs'), String(port)], { env, stdio: ['ignore', 'pipe', 'pipe'] });
      try {
        await new Promise<void>((resolve, reject) => {
          child.stdout!.on('data', (d) => String(d).includes('Serving') && resolve());
          child.on('exit', (code) => reject(new Error(`server exited ${code}`)));
        });
        const r = await fetch(`http://127.0.0.1:${port}/`);
        expect(r.status).toBe(200);
        expect(await r.text()).toBe('home');
      } finally {
        child.kill();
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
