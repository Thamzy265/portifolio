import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import bio from '../../data/bio.json';
import projects from '../../data/projects.json';

const scenes = bio.scenes;
const pills = (page: Page) => page.getByRole('group', { name: 'Scenes' }).getByRole('button');
const pill = (page: Page, label: string) => page.getByRole('group', { name: 'Scenes' }).getByRole('button', { name: label, exact: true });
const bubble = (page: Page) => page.locator('.bubble');

/** Open the homepage and wait until the hero has hydrated (its API is on window). */
async function goHome(page: Page, hash = '') {
  await page.goto(`/${hash}`);
  await page.waitForFunction(() => typeof (window as unknown as { showScene?: unknown }).showScene === 'function');
}

async function currentScene(page: Page) {
  return page.locator('.pill[aria-current="true"]').getAttribute('data-scene');
}

test.describe('hero scenes', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('server-rendered Intro scene and five pills', async ({ page }) => {
    await goHome(page);
    await expect(pills(page)).toHaveCount(5);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(`${bio.name}, ${bio.role}`);
    await expect(page.locator('#scene-title')).toHaveText(scenes[0].title);
    await expect(bubble(page)).toHaveText(scenes[0].avatarLine);
  });

  test('the page keeps exactly one h1 (name and role) after a scene change and at the bottom of the page (F7)', async ({ page }) => {
    await goHome(page);
    const h1 = page.locator('h1');
    await page.evaluate(() => (window as unknown as { showScene: (id: string) => void }).showScene('about'));
    await expect.poll(() => currentScene(page)).toBe('about');
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText(`${bio.name}, ${bio.role}`);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(300);
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText(`${bio.name}, ${bio.role}`);
  });

  test('every scene is reachable by its pill', async ({ page }) => {
    await goHome(page);
    for (const s of scenes) {
      await pill(page, s.label).click();
      await expect(pill(page, s.label)).toHaveAttribute('aria-current', 'true');
      await expect(page.locator('#scene-title')).toHaveText(s.title);
      await expect(bubble(page)).toHaveText(s.avatarLine);
    }
  });

  test('arrow keys move between pills and change the scene', async ({ page }) => {
    await goHome(page);
    await pill(page, 'Intro').focus();
    await page.keyboard.press('ArrowRight');
    await expect(pill(page, 'About')).toBeFocused();
    await expect(pill(page, 'About')).toHaveAttribute('aria-current', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(pill(page, 'Projects')).toHaveAttribute('aria-current', 'true');
    await page.keyboard.press('ArrowLeft');
    await expect(pill(page, 'About')).toHaveAttribute('aria-current', 'true');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(pill(page, 'Contact')).toHaveAttribute('aria-current', 'true');
  });

  test('scrolling through the pinned hero walks the scenes in order', async ({ page }) => {
    await goHome(page);
    for (let i = 0; i < scenes.length; i++) {
      await page.evaluate((i) => {
        const track = document.querySelector('.hero-track') as HTMLElement;
        const span = track.offsetHeight - innerHeight;
        scrollTo(0, track.offsetTop + (span * (i + 0.5)) / 5);
      }, i);
      await expect.poll(() => currentScene(page)).toBe(scenes[i].id);
    }
  });

  test('window.showScene and window.showProject drive the hero', async ({ page }) => {
    await goHome(page);
    await page.evaluate(() => (window as unknown as { showScene: (id: string) => void }).showScene('skills'));
    await expect.poll(() => currentScene(page)).toBe('skills');
    await expect(bubble(page)).toHaveText(scenes[3].avatarLine);

    const tmis = projects.find((p) => p.id === 'tmis')!;
    await page.evaluate(() => (window as unknown as { showProject: (id: string) => void }).showProject('tmis'));
    await expect.poll(() => currentScene(page)).toBe('projects');
    await expect(bubble(page)).toHaveText(tmis.avatarLine);
    await expect(page.getByRole('button', { name: new RegExp(`^${tmis.title}`) })).toHaveAttribute('aria-pressed', 'true');
  });

  test('"Ask me about it" shows the project in the hero', async ({ page }) => {
    await goHome(page);
    const akasi = projects.find((p) => p.id === 'akasi')!;
    await page.getByRole('button', { name: `Ask me about it: ${akasi.title}` }).click();
    await expect.poll(() => currentScene(page)).toBe('projects');
    await expect(bubble(page)).toHaveText(akasi.avatarLine);
    await expect.poll(() => page.evaluate(() => scrollY < (document.querySelector('.hero-track') as HTMLElement).offsetHeight)).toBe(true);
  });
});

/** Wait until a smooth scroll has stopped: scrollY is the same twice, 300 ms apart. */
async function settle(page: Page) {
  let last = -1;
  await expect
    .poll(async () => {
      const y = await page.evaluate(() => scrollY);
      const same = y === last;
      last = y;
      return same;
    }, { intervals: [300], timeout: 10_000 })
    .toBe(true);
}

const heroInView = (page: Page) =>
  page.evaluate(() => {
    const t = document.querySelector('.hero-track') as HTMLElement;
    return scrollY >= t.offsetTop - 1 && scrollY <= t.offsetTop + t.offsetHeight - innerHeight + 1;
  });

test.describe('"Ask me about it" from far down the page (F1)', () => {
  test('390x844: Ask on the last Featured row (3D) shows 3D in the hero once the scroll ends', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await goHome(page);
    const p3d = projects.find((p) => p.id === '3d')!;
    const ask = page.getByRole('button', { name: `Ask me about it: ${p3d.title}` });
    await ask.scrollIntoViewIfNeeded();
    await settle(page);
    await ask.click();
    await settle(page);
    await page.waitForTimeout(400);
    expect(await heroInView(page)).toBe(true);
    expect(await currentScene(page)).toBe('projects');
    await expect(bubble(page)).toHaveText(p3d.avatarLine);
    await expect(page.locator('.mini-projects').getByRole('button', { name: new RegExp(`^${p3d.title}`) })).toHaveAttribute('aria-pressed', 'true');
  });

  test('1280x800: window.showProject from the Contact section keeps the project once the scroll ends', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await goHome(page);
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await settle(page);
    const tmis = projects.find((p) => p.id === 'tmis')!;
    await page.evaluate(() => (window as unknown as { showProject: (id: string) => void }).showProject('tmis'));
    await settle(page);
    await page.waitForTimeout(400);
    expect(await heroInView(page)).toBe(true);
    await expect(bubble(page)).toHaveText(tmis.avatarLine);
    await expect(page.locator('.mini-projects [aria-pressed="true"]')).toHaveCount(1);
  });

  test('1280x800: Projects pill, then the header Work link, then Ask on TMIS brings the hero back with the TMIS line', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await goHome(page);
    await pill(page, 'Projects').click();
    await settle(page);
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work', exact: true }).click();
    await settle(page);
    expect(await heroInView(page)).toBe(false);
    const tmis = projects.find((p) => p.id === 'tmis')!;
    await page.getByRole('button', { name: `Ask me about it: ${tmis.title}` }).click();
    await settle(page);
    expect(await heroInView(page)).toBe(true);
    await expect(bubble(page)).toHaveText(tmis.avatarLine);
    await expect(page.locator('.mini-projects').getByRole('button', { name: new RegExp(`^${tmis.title}`) })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('page content', () => {
  test('sections in order: About, Featured, Skills, More work, Contact', async ({ page }) => {
    await goHome(page);
    const ids = await page.locator('main > section').evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual(['top', 'about', 'work', 'skills', 'more', 'contact']);
  });

  test('featured and more work match the decisions', async ({ page }) => {
    await goHome(page);
    const featured = await page.locator('#work article').evaluateAll((els) => els.map((e) => e.id));
    expect(featured).toEqual(['project-marketsa', 'project-akasi', 'project-tmis', 'project-3d']);
    const more = page.locator("#more .irow");
    await expect(more).toHaveCount(3);
    for (const id of ['perivoli', 'wideya', 'sctp']) {
      await expect(page.locator('#more')).toContainText(projects.find((p) => p.id === id)!.title);
    }
    await expect(page.getByRole('link', { name: bio.more.seeAll })).toHaveAttribute('href', '/projects');
  });

  test('says 8 years and never 7', async ({ page }) => {
    await goHome(page);
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/\b7 years\b/);
    await expect(page.locator('#about .stat').first()).toContainText('8');
  });

  for (const width of [320, 1280]) {
    test(`the production-systems fact ends on 10+ in About and the hero, inside the window at ${width}px (F6)`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.setViewportSize({ width, height: 800 });
      await goHome(page);
      const fact = bio.facts.find((f) => /production systems/.test(f.label))!;
      const stat = page.locator('#about .stat').filter({ hasText: fact.label });
      await stat.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1300); // any count-up would have finished
      await expect(stat.locator('b')).toHaveText(fact.value);
      expect(fact.value).toBe('10+');
      const box = await stat.locator('b').evaluate((b) => ({ right: b.getBoundingClientRect().right, parent: b.parentElement!.getBoundingClientRect().right }));
      expect(box.right, '10+ stays inside its card').toBeLessThanOrEqual(box.parent + 1);
      await pill(page, 'About').click();
      await expect(page.locator('.scene-stickers')).toContainText(`${fact.value} ${fact.label}`);
      expect(errors).toEqual([]);
    });
  }

  test('contact form posts the same fields Netlify detects in __forms.html', async ({ page }) => {
    const forms = readFileSync('public/__forms.html', 'utf8');
    const expected = [...forms.matchAll(/name="([^"]+)"/g)].map((m) => m[1]).filter((n) => n !== 'contact').sort();
    await goHome(page);
    const form = page.locator('form[name="contact"]');
    await expect(form).toHaveAttribute('data-netlify', 'true');
    await expect(form).toHaveAttribute('netlify-honeypot', 'bot-field');
    const names = (await form.locator('[name]').evaluateAll((els) => els.map((e) => e.getAttribute('name')!))).sort();
    expect(names).toEqual(expected);
    await expect(form.locator('input[name="form-name"]')).toHaveValue('contact');
  });

  test('contact form shows an error under each empty field and focuses the first', async ({ page }) => {
    await goHome(page);
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('#f-name')).toBeFocused();
    await expect(page.locator('#f-name-error')).toHaveText('Enter your name');
    await expect(page.locator('#f-email-error')).toHaveText('Enter an email like name@example.com');
    await expect(page.locator('#f-msg-error')).toHaveText('Write a message');
    await expect(page.locator('#f-name')).toHaveAttribute('aria-describedby', 'f-name-error');
    await expect(page.locator('#f-name')).toHaveAttribute('aria-invalid', 'true');
  });

  test('old homepage anchors reach their content on /projects', async ({ page }) => {
    for (const id of ['experience', 'industries', 'capabilities', 'showcase']) {
      await page.goto(`/#${id}`);
      await expect(page).toHaveURL(new RegExp(`/projects#${id}$`));
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
  });

  test('no requests to Google Fonts', async ({ page }) => {
    const hosts: string[] = [];
    page.on('request', (r) => hosts.push(new URL(r.url()).host));
    await goHome(page);
    await page.goto('/projects');
    expect(hosts.filter((h) => /google|gstatic/.test(h))).toEqual([]);
  });
});

test.describe('no sideways scroll', () => {
  for (const width of [320, 390, 1100, 1280, 1440]) {
    for (const path of ['/', '/projects']) {
      test(`${path} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 15));
          }
        });
        const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        expect(sw).toBeLessThanOrEqual(cw);
      });
    }
  }
});

test.describe('phone fixes from QA', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('outcome headlines are at most 3 lines', async ({ page }) => {
    await goHome(page);
    const lines = await page.locator('.hl--sentence').evaluateAll((els) =>
      els.map((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight))),
    );
    expect(lines.length).toBe(2);
    for (const n of lines) expect(n).toBeLessThanOrEqual(3);
  });

  test('the colour band runs the full height of each featured row', async ({ page }) => {
    await goHome(page);
    const gaps = await page.locator('.row2').evaluateAll((rows) =>
      rows.map((r) => r.getBoundingClientRect().height - (r.querySelector('.band') as HTMLElement).getBoundingClientRect().height),
    );
    for (const g of gaps) expect(g).toBeLessThanOrEqual(8);
  });
});

test.describe('focus', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('dark buttons get a visible ring with a paper inner ring', async ({ page }) => {
    await goHome(page);
    await page.locator('#work').scrollIntoViewIfNeeded();
    const ask = page.getByRole('button', { name: /^Ask me about it: MarketSA/ });
    await ask.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(ask).toBeFocused();
    const style = await ask.evaluate((e) => {
      const s = getComputedStyle(e);
      return { outline: s.outlineStyle, width: s.outlineWidth, shadow: s.boxShadow };
    });
    expect(style.outline).toBe('solid');
    expect(style.width).toBe('3px');
    expect(style.shadow).toContain('inset');
    expect(style.shadow).toContain('rgb(255, 253, 248)');
  });
});

test.describe('avatar', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('wakes and presents on a scene change', async ({ page }) => {
    await goHome(page);
    await expect(page.locator('.avatar')).toHaveAttribute('data-state', 'sleep');
    await pill(page, 'About').click();
    await expect.poll(() => page.locator('.avatar').getAttribute('data-state'), { timeout: 15_000 }).toBe('present');
  });

  test('reduced motion shows the still portrait only', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await goHome(page);
    await pill(page, 'About').click();
    await page.waitForTimeout(500);
    const vids = await page.locator('.avatar video').evaluateAll((vs) => vs.map((v) => ({ src: (v as HTMLVideoElement).currentSrc, shown: getComputedStyle(v).display !== 'none' && getComputedStyle(v).opacity !== '0' })));
    for (const v of vids) {
      expect(v.src).toBe('');
      expect(v.shown).toBe(false);
    }
    await expect(page.getByRole('img', { name: 'William Nasoni, illustrated portrait' })).toBeVisible();
    await ctx.close();
  });
});

// Country count is 8 (PM decision 2026-12-21): the facts strip must end on "8 countries"
// after the count-up and under reduced motion, with no sideways scroll.
test.describe('About facts strip: 8 countries', () => {
  for (const width of [320, 1440]) {
    for (const reduced of [false, true]) {
      test(`ends on "8 countries" at ${width}px${reduced ? ' with reduced motion' : ' after the count-up'}, no sideways scroll`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
        const page = await ctx.newPage();
        // Record every value the figure shows, from before hydration, so the test can prove
        // whether the count-up ran (the server text is already "8").
        await page.addInitScript(() => {
          const w = window as unknown as { __countVals: string[] };
          w.__countVals = [];
          const read = () => {
            const s = [...document.querySelectorAll('#about .stat')].find((e) => /countries/.test(e.textContent ?? ''));
            const t = s?.querySelector('b')?.textContent;
            if (t != null && w.__countVals[w.__countVals.length - 1] !== t) w.__countVals.push(t);
          };
          new MutationObserver(read).observe(document, { subtree: true, childList: true, characterData: true });
          document.addEventListener('DOMContentLoaded', read);
        });
        await goHome(page);
        const stat = page.locator('#about .stat').filter({ hasText: 'countries' });
        await stat.scrollIntoViewIfNeeded();
        const vals = () => page.evaluate(() => (window as unknown as { __countVals: string[] }).__countVals);
        if (!reduced) {
          await expect.poll(async () => (await vals()).some((v) => v !== '8'), { timeout: 5000, message: 'count-up animation started' }).toBe(true);
        }
        await expect(stat.locator('b')).toHaveText('8', { timeout: 5000 });
        const seen = await vals();
        expect(seen[seen.length - 1]).toBe('8');
        if (reduced) expect(seen.filter((v) => v !== '8'), 'no intermediate values').toEqual([]);
        await expect(stat).toHaveText(/^8\s*countries$/);
        const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        expect(sw, 'scrollWidth').toBeLessThanOrEqual(cw);
        await ctx.close();
      });
    }
  }
});
