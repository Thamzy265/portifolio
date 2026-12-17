import { expect, test } from '@playwright/test';
import bio from '../../data/bio.json';
import projects from '../../data/projects.json';

test.describe('/projects', () => {
  test('lists every project', async ({ page }) => {
    await page.goto('/projects');
    for (const p of projects) {
      const card = page.locator(`#project-${p.id}`);
      await expect(card, p.id).toBeVisible();
      await expect(card).toContainText(p.title);
    }
  });

  test('contains the sections moved from the homepage', async ({ page }) => {
    await page.goto('/projects');
    await expect(page.locator('#showcase h2')).toHaveText(bio.showcase.title);
    await expect(page.locator('#industries h2')).toHaveText(bio.industriesSection.title);
    await expect(page.locator('#capabilities h2')).toHaveText(bio.capabilitiesSection.title);
    await expect(page.locator('#experience h2')).toHaveText(bio.experienceSection.title);
    await expect(page.locator('#industries article')).toHaveCount(bio.industries.length);
    await expect(page.locator('#capabilities li')).toHaveCount(bio.capabilities.length);
    await expect(page.locator('#experience li')).toHaveCount(bio.experience.length);
    for (const e of bio.experience) await expect(page.locator('#experience')).toContainText(e.company);
  });

  test('keeps the MarketSA case study and the Akasi walkthrough', async ({ page }) => {
    await page.goto('/projects');
    for (const block of projects.find((p) => p.id === 'marketsa')!.caseStudy!.story) {
      await expect(page.locator('#featured')).toContainText(block.label);
    }
    await expect(page.getByRole('button', { name: /^Play the walkthrough/ })).toBeVisible();
  });

  test('a project with no sourced status shows no status sticker; the featured four keep theirs (F5)', async ({ page }) => {
    await page.goto('/projects');
    for (const p of projects) {
      const sticker = page.locator(`#project-${p.id} .pj-top .status`);
      if (['marketsa', 'akasi', 'tmis', '3d'].includes(p.id)) await expect(sticker, p.id).toHaveCount(1);
      else await expect(sticker, p.id).toHaveCount(0);
    }
  });

  test('the school figures show the sourced numbers inside their card at 320px, no 300+ schools (F6)', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/projects');
    const edu = bio.industries.find((i) => i.id === 'education')!;
    const num = page.locator('article:has(#ind-education) .num');
    await expect(num.locator('b')).toHaveText(edu.headline.value);
    await expect(num).toContainText(edu.headline.label);
    const r = await num.evaluate((n) => ({ right: n.querySelector('b')!.getBoundingClientRect().right, labelRight: n.querySelector('span')!.getBoundingClientRect().right, card: n.closest('.ind')!.getBoundingClientRect().right }));
    expect(r.right).toBeLessThanOrEqual(r.card);
    expect(r.labelRight).toBeLessThanOrEqual(r.card + 1);
    await expect(page.locator('#industries')).toContainText('300 primary schools');
    await expect(page.locator('#industries')).toContainText('23,000 teachers');
    await expect(page.locator('#selected-work')).toContainText('23,000+ teachers registered');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await page.locator('body').innerText()).not.toMatch(/300\+ schools/i);
  });

  test('the header nav links to /projects on both pages, and it opens there (F14)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const path of ['/', '/projects']) {
      await page.goto(path);
      const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Projects', exact: true });
      await expect(link, path).toHaveAttribute('href', '/projects');
    }
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Projects', exact: true }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.locator('h1')).toHaveText(bio.projectsPage.title);
  });

  test('has one h1 and external links open safely', async ({ page }) => {
    await page.goto('/projects');
    await expect(page.locator('h1')).toHaveCount(1);
    const rels = await page.locator('a[target="_blank"]').evaluateAll((as) => as.map((a) => a.getAttribute('rel')));
    for (const r of rels) expect(r).toBe('noopener noreferrer');
  });
});
