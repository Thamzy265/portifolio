// next dev 15.5.31 listens on all interfaces unless told otherwise; keep the dev server on loopback.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts as Record<string, string>;

describe('package.json scripts', () => {
  it('binds the dev server to 127.0.0.1 only', () => {
    expect(scripts.dev).toMatch(/^next dev\b.*(-H|--hostname)[ =]127\.0\.0\.1(\s|$)/);
  });
});
