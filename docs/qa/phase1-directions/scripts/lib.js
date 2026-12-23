const { chromium } = require('/home/tama/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core');
const exe = process.env.HOME + '/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome';
const BASE = 'http://127.0.0.1:8780/mockups/';
const DIRS = { A: '', B: 'b-notebook/', C: 'c-line/', D: 'd-report/' };
const SW = { A: '.pill', B: '.tab', C: '.stn', D: '.tab' };
async function open(browser, dir, page, { w = 1440, h = 900, reduce = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  const errors = [], failed = [], reqs = [];
  p.on('pageerror', e => errors.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  p.on('requestfailed', r => failed.push(r.url() + ' ' + (r.failure() && r.failure().errorText)));
  p.on('response', r => { if (r.status() >= 400) failed.push(r.url() + ' ' + r.status()); });
  p.on('request', r => reqs.push(r.url()));
  await p.goto(BASE + DIRS[dir] + page, { waitUntil: 'load' });
  await p.waitForTimeout(1200);
  return { ctx, p, errors, failed, reqs };
}
module.exports = { chromium, exe, BASE, DIRS, SW, open };
