// Regenerates public/cv/William-Nasoni-CV.pdf and cv-source/pdf-source.sha256.
// Usage: node cv-source/regenerate.cjs
// Browser, first one that exists wins: CHROME_PATH, PW_CHROMIUM, a cached Playwright
// headless shell (~/.cache/ms-playwright), then Playwright's own default.
// Only a headless shell is allowed: full Chrome writes its whole user-agent string into the
// PDF's /Creator, and the PDF must say "Chromium". The script refuses such a PDF.
const { chromium } = require('@playwright/test');
const { createHash } = require('node:crypto');
const { existsSync, readdirSync, readFileSync, writeFileSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function cachedHeadlessShell() {
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), '.cache', 'ms-playwright');
  if (!existsSync(root)) return undefined;
  const dirs = readdirSync(root).filter((d) => /^chromium_headless_shell-\d+$/.test(d)).sort((a, b) => parseInt(b.split('-')[1]) - parseInt(a.split('-')[1]));
  for (const d of dirs) {
    const exe = path.join(root, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
    if (existsSync(exe)) return exe;
  }
  return undefined;
}

function browserPath() {
  for (const name of ['CHROME_PATH', 'PW_CHROMIUM']) {
    const p = process.env[name];
    if (p) {
      if (!existsSync(p)) throw new Error(name + ' is set but does not exist: ' + p);
      return p;
    }
  }
  return cachedHeadlessShell(); // undefined: Playwright's default
}

(async () => {
  const html = path.join(__dirname, 'cv.html');
  const executablePath = browserPath();
  const b = await chromium.launch(executablePath ? { executablePath } : {});
  const p = await b.newPage();
  await p.goto('file://' + html, { waitUntil: 'networkidle' });
  const pdf = await p.pdf({
    format: 'A4',
    printBackground: true,
    margin: { top: '13mm', bottom: '13mm', left: '14mm', right: '14mm' },
  });
  await b.close();
  const creator = /\/Creator \(([^)]*)\)/.exec(pdf.toString('latin1'))?.[1];
  if (creator !== 'Chromium') {
    throw new Error('The PDF Creator is "' + creator + '", not "Chromium": use a headless shell (set CHROME_PATH or PW_CHROMIUM to chrome-headless-shell), not full Chrome. Nothing was written.');
  }
  writeFileSync(path.join(__dirname, '../public/cv/William-Nasoni-CV.pdf'), pdf);
  const sha = createHash('sha256').update(readFileSync(html)).digest('hex');
  writeFileSync(path.join(__dirname, 'pdf-source.sha256'), sha + '\n');
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
