import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

// End-of-life dates for Node.js majors, from https://github.com/nodejs/Release (schedule.json).
// Add a line when a major reaches EOL; the test fails if the pinned major is on or past its date.
// Odd (non-LTS) majors are listed too so they cannot be pinned by accident.
const NODE_EOL: Record<number, string> = {
  18: '2025-04-30',
  20: '2026-04-30',
  22: '2027-04-30',
  24: '2028-04-30',
  25: '2026-06-01',
  26: '2029-04-30',
};

const netlifyMajor = () => {
  const m = read('netlify.toml').match(/^\s*NODE_VERSION\s*=\s*"(\d+)(?:\.[^"]*)?"/m);
  if (!m) throw new Error('NODE_VERSION not found in netlify.toml');
  return Number(m[1]);
};

describe('Node version pin', () => {
  it('netlify.toml NODE_VERSION, .nvmrc and package.json engines agree', () => {
    const nvmrc = read('.nvmrc').trim().replace(/^v/, '');
    expect(nvmrc).toMatch(/^\d+$/);
    const engines = (JSON.parse(read('package.json')) as { engines?: { node?: string } }).engines?.node;
    expect(engines).toBeDefined();
    const major = netlifyMajor();
    expect(Number(nvmrc)).toBe(major);
    expect(engines).toBe(`>=${major}`);
  });

  it('pinned Node major is known and not end-of-life today', () => {
    const major = netlifyMajor();
    const eol = NODE_EOL[major];
    expect(eol, `Node ${major} is missing from NODE_EOL`).toBeDefined();
    const today = new Date().toISOString().slice(0, 10);
    expect(today < eol, `Node ${major} reached end of life on ${eol}`).toBe(true);
  });
});
