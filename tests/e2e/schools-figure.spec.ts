// Tester: the long education headline label must fit its card at every width and
// under enlarged text, with "300" kept on the same card as its label.
import { expect, test } from '@playwright/test';

const widths = [320, 390, 768, 1100, 1440];

async function measure(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const num = document.querySelector('#industries .num')!;
    const b = num.querySelector('b')!.getBoundingClientRect();
    const s = num.querySelector('span')!.getBoundingClientRect();
    const card = num.closest('.ind')!.getBoundingClientRect();
    const doc = document.documentElement;
    return {
      bRight: b.right, bLeft: b.left, sRight: s.right, sLeft: s.left, cardL: card.left, cardR: card.right,
      bw: b.width, sTop: s.top, bBottom: b.bottom,
      scroll: doc.scrollWidth - doc.clientWidth,
      text: num.textContent,
    };
  });
}

test.describe('education headline: 300 + long label', () => {
  for (const w of widths) {
    test(`fits its card with no sideways scroll at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto('/projects');
      const m = await measure(page);
      expect(m.text).toContain('300');
      expect(m.text).toContain('Primary schools on one attendance system');
      expect(m.bLeft).toBeGreaterThanOrEqual(m.cardL - 1);
      expect(m.bRight).toBeLessThanOrEqual(m.cardR + 1);
      expect(m.sLeft).toBeGreaterThanOrEqual(m.cardL - 1);
      expect(m.sRight).toBeLessThanOrEqual(m.cardR + 1);
      expect(m.bw).toBeGreaterThan(10); // value not collapsed or clipped
      expect(m.scroll).toBeLessThanOrEqual(0);
    });
  }

  test('300 is one unbroken token (not split across lines)', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/projects');
    const lines = await page.locator('#industries .num b').first().evaluate((b) => b.getClientRects().length);
    expect(lines).toBe(1);
  });

  test('large text (root font 200%) at 320px does not overflow the card or the page', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/projects');
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const m = await measure(page);
    expect(m.bRight).toBeLessThanOrEqual(m.cardR + 1);
    expect(m.sRight).toBeLessThanOrEqual(m.cardR + 1);
    expect(m.scroll).toBeLessThanOrEqual(0);
  });

  test('reduced motion still shows exactly 300', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/projects');
    await expect(page.locator('#industries .num b').first()).toHaveText('300');
    await page.waitForTimeout(1500);
    await expect(page.locator('#industries .num b').first()).toHaveText('300');
  });

  test('no 300+ next to schools in the page title, meta description or OG tags', async ({ page }) => {
    await page.goto('/projects');
    const meta = await page.evaluate(() => [document.title, ...[...document.querySelectorAll('meta')].map((m) => m.content)].join('\n'));
    expect(meta).not.toMatch(/300\s*\+/);
    expect(meta).not.toMatch(/PLACEHOLDER/);
  });
});
