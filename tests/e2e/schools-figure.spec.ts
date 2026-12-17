// Tester: the long education headline label must fit its card at every width and
// under enlarged text, with "300" kept on the same card as its label.
import { expect, test } from '@playwright/test';
import bio from '../../data/bio.json';

const edu = bio.industries.find((i) => i.id === 'education')!;
// The education card is the article whose heading has this id.
const CARD = 'article:has(#ind-education)';

const widths = [320, 390, 768, 1100, 1440];

async function measure(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const num = document.querySelector('#ind-education')!.closest('.ind')!.querySelector('.num')!;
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
      expect(m.text).toContain(edu.headline.value);
      expect(m.text).toContain(edu.headline.label);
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
    const lines = await page.locator(`${CARD} .num b`).evaluate((b) => b.getClientRects().length);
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

  test('no 300+ next to schools in the page title, meta description or OG tags', async ({ page }) => {
    await page.goto('/projects');
    const meta = await page.evaluate(() => [document.title, ...[...document.querySelectorAll('meta')].map((m) => m.content)].join('\n'));
    expect(meta).not.toMatch(/300\s*\+[^\n]{0,40}schools?/i);
    expect(meta).not.toMatch(/schools?[^\n]{0,40}300\s*\+/i);
    expect(meta).not.toMatch(/PLACEHOLDER/);
  });
});
