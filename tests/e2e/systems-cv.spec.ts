// Tester e2e for the production-systems fact and the CV download (PM decision 2026-12-21).
// The expected values are written out here, not read from bio.json, so a data change cannot
// make these pass by moving the expectation with it.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const pill = (page: Page, label: string) => page.getByRole('group', { name: 'Scenes' }).getByRole('button', { name: label, exact: true });
async function goHome(page: Page) {
  await page.goto('/');
  await page.waitForFunction(() => typeof (window as unknown as { showScene?: unknown }).showScene === 'function');
}

test.describe('About facts strip: 10+ production systems', () => {
  for (const width of [320, 1440]) {
    for (const reduced of [false, true]) {
      test(`ends on "10+" at ${width}px${reduced ? ' with reduced motion' : ' after the count-up'}, no sideways scroll`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
        const page = await ctx.newPage();
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        // Record every value the figure shows, from before hydration (the server text is already "10+").
        await page.addInitScript(() => {
          const w = window as unknown as { __vals: string[] };
          w.__vals = [];
          const read = () => {
            const s = [...document.querySelectorAll('#about .stat')].find((e) => /production systems/.test(e.textContent ?? ''));
            const t = s?.querySelector('b')?.textContent;
            if (t != null && w.__vals[w.__vals.length - 1] !== t) w.__vals.push(t);
          };
          new MutationObserver(read).observe(document, { subtree: true, childList: true, characterData: true });
          document.addEventListener('DOMContentLoaded', read);
        });
        await goHome(page);
        const stat = page.locator('#about .stat').filter({ hasText: 'production systems' });
        await stat.scrollIntoViewIfNeeded();
        const vals = () => page.evaluate(() => (window as unknown as { __vals: string[] }).__vals);
        if (!reduced) {
          await expect.poll(async () => (await vals()).some((v) => v !== '10+'), { timeout: 5000, message: 'count-up animation started' }).toBe(true);
        }
        await expect(stat.locator('b')).toHaveText('10+', { timeout: 5000 });
        await page.waitForTimeout(1400); // the animation is 1.1 s: nothing may overwrite the end value afterwards
        const seen = await vals();
        expect(seen[seen.length - 1]).toBe('10+');
        if (reduced) expect(seen.filter((v) => v !== '10+'), 'no intermediate values').toEqual([]);
        else for (const v of seen) expect(v, 'every intermediate value is a whole number from 0 to 10, or the end value').toMatch(/^(10\+|\d|10)$/);
        await expect(stat).toHaveText(/^10\+\s*production systems$/);
        await expect(stat.locator('b')).not.toHaveClass(/is-placeholder/);
        const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        expect(sw, 'scrollWidth').toBeLessThanOrEqual(cw);
        expect(errors).toEqual([]);
        await ctx.close();
      });
    }
  }

  for (const reduced of [false, true]) {
    test(`the hero About sticker says "10+ production systems"${reduced ? ' with reduced motion' : ''}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const page = await ctx.newPage();
      await goHome(page);
      await pill(page, 'About').click();
      const stickers = page.locator('.scene-stickers');
      await expect(stickers).toContainText('10+ production systems');
      await expect(stickers).toContainText('8 years building');
      await expect(stickers).toContainText('8 countries');
      await expect(stickers.locator('.is-placeholder')).toHaveCount(0);
      await ctx.close();
    });
  }

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    test('the About strip is already 10+, with no placeholder text anywhere in the page text', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#about .stat').filter({ hasText: 'production systems' })).toHaveText(/^10\+\s*production systems$/);
      expect(await page.locator('body').innerText()).not.toMatch(/\[PLACEHOLDER: count\]/);
    });
  });

  test('"10+ production systems" appears nowhere as another number in the visible text of / and /projects', async ({ page }) => {
    for (const path of ['/', '/projects']) {
      await page.goto(path);
      const text = await page.locator('body').innerText();
      for (const m of text.matchAll(/(\S+)\s+production systems/gi)) {
        if (/^\d/.test(m[1])) expect(m[1], `${path}: ${m[0]}`).toBe('10+');
      }
      expect(text, path).not.toMatch(/\[PLACEHOLDER: count\]/);
    }
  });
});

test.describe('the CV download', () => {
  const file = readFileSync('public/cv/William-Nasoni-CV.pdf');

  test('every "Download CV" link on / and /projects points at the PDF, and the site serves exactly the committed file', async ({ page, request }) => {
    for (const path of ['/', '/projects']) {
      await page.goto(path);
      const links = page.getByRole('link', { name: 'Download CV' });
      expect(await links.count(), `${path} has a Download CV link`).toBeGreaterThan(0);
      for (const l of await links.all()) {
        await expect(l).toHaveAttribute('href', '/cv/William-Nasoni-CV.pdf');
        await expect(l).toHaveAttribute('download', /.*/);
      }
    }
    const res = await request.get('/cv/William-Nasoni-CV.pdf');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toMatch(/^application\/pdf/);
    const body = await res.body();
    expect(body.subarray(0, 5).toString()).toBe('%PDF-');
    expect(createHash('sha256').update(body).digest('hex')).toBe(createHash('sha256').update(file).digest('hex'));
  });

  test('clicking Download CV in the hero starts a download of William-Nasoni-CV.pdf with the committed bytes', async ({ page }) => {
    await goHome(page);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download CV' }).first().click()]);
    expect(dl.suggestedFilename()).toBe('William-Nasoni-CV.pdf');
    const path = await dl.path();
    expect(createHash('sha256').update(readFileSync(path)).digest('hex')).toBe(createHash('sha256').update(file).digest('hex'));
  });

  test('a wrong path does not serve the CV: /cv/ and a wrong-case name are 404, not the PDF', async ({ request }) => {
    for (const p of ['/cv/', '/cv/william-nasoni-cv.pdf', '/cv/William-Nasoni-CV.pdf.bak']) {
      const r = await request.get(p);
      // scripts/serve-out.mjs answers an unknown path with 404 and text/plain "Not found".
      expect(r.status(), p).toBe(404);
      expect(r.headers()['content-type'] ?? '', p).not.toMatch(/application\/pdf/);
    }
  });
});
