// Tester edge cases for Phase 2: hero API abuse, avatar failures, layout on short
// screens, accessibility, the contact form's failure paths, and links.
import { expect, test, type Page } from '@playwright/test';
import bio from '../../data/bio.json';
import projects from '../../data/projects.json';

type Win = { showScene?: (id: unknown) => unknown; showProject?: (id: unknown) => unknown };
const scenes = bio.scenes;
const pill = (page: Page, label: string) => page.getByRole('group', { name: 'Scenes' }).getByRole('button', { name: label, exact: true });
const current = (page: Page) => page.locator('.pill[aria-current="true"]').getAttribute('data-scene');

async function goHome(page: Page, hash = '') {
  await page.goto(`/${hash}`);
  await page.waitForFunction(() => typeof (window as unknown as Win).showScene === 'function');
}

test.describe('window.showScene / showProject with bad input', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('unknown, empty, non-string and prototype ids return false and leave the hero alone', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await goHome(page);
    const results = await page.evaluate(() => {
      const w = window as unknown as Win;
      const bad = ['nope', '', 'INTRO', '__proto__', 'constructor', '<img src=x onerror=alert(1)>', undefined, null, 7, {}];
      return bad.flatMap((v) => [w.showScene!(v), w.showProject!(v)]);
    });
    expect(results.every((r) => r === false)).toBe(true);
    expect(await current(page)).toBe('intro');
    await expect(page.locator('.bubble')).toHaveText(scenes[0].avatarLine);
    expect(errors).toEqual([]);
  });

  test('valid ids return true', async ({ page }) => {
    await goHome(page);
    const r = await page.evaluate(() => [(window as unknown as Win).showScene!('about'), (window as unknown as Win).showProject!('tmis')]);
    expect(r).toEqual([true, true]);
  });

  test('rapid scene changes settle on the last one, with its heading and bubble line', async ({ page }) => {
    await goHome(page);
    await page.evaluate(() => {
      const w = window as unknown as Win;
      for (let i = 0; i < 50; i++) w.showScene!(['about', 'projects', 'skills', 'contact', 'intro'][i % 5]);
      w.showScene!('skills');
    });
    await expect.poll(() => current(page)).toBe('skills');
    await expect(page.locator('#scene-title')).toHaveText(scenes[3].title);
    await expect(page.locator('.bubble')).toHaveText(scenes[3].avatarLine);
    await expect(page.locator('.pill[aria-current="true"]')).toHaveCount(1);
  });

  test('every project in the data can be shown, and none leaves two pressed buttons', async ({ page }) => {
    await goHome(page);
    for (const p of projects) {
      const ok = await page.evaluate((id) => (window as unknown as Win).showProject!(id), p.id);
      expect(ok, p.id).toBe(true);
      await expect(page.locator('.bubble'), p.id).toHaveText(p.avatarLine);
      await expect(page.locator('.mini-projects [aria-pressed="true"]')).toHaveCount(p.placement === 'featured' ? 1 : 0);
    }
  });
});

test.describe('hero navigation', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('arrow keys wrap at both ends, and other arrows do nothing', async ({ page }) => {
    await goHome(page);
    await pill(page, 'Contact').focus();
    await page.keyboard.press('ArrowRight');
    await expect(pill(page, 'Intro')).toBeFocused();
    await expect(pill(page, 'Intro')).toHaveAttribute('aria-current', 'true');
    await page.keyboard.press('ArrowLeft');
    await expect(pill(page, 'Contact')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await expect(pill(page, 'Contact')).toBeFocused();
    expect(await current(page)).toBe('contact');
  });

  test('scrolling forward through every scene, then back, follows the scroll position', async ({ page }) => {
    await goHome(page);
    const at = (i: number) =>
      page.evaluate((i) => {
        const t = document.querySelector('.hero-track') as HTMLElement;
        scrollTo(0, t.offsetTop + ((t.offsetHeight - innerHeight) * (i + 0.5)) / 5);
      }, i);
    for (const i of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
      await at(i);
      await expect.poll(() => current(page)).toBe(scenes[i].id);
      await expect(page.locator('.bubble')).toHaveText(scenes[i].avatarLine);
    }
  });

  test('keeps the chosen scene when the window is resized across 1100px, with no sideways scroll', async ({ page }) => {
    await goHome(page);
    await pill(page, 'Skills').click();
    await expect.poll(() => current(page)).toBe('skills');
    for (const w of [1099, 1100, 1101, 768, 1280]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.waitForTimeout(150);
      expect(await current(page), `at ${w}`).toBe('skills');
      await expect(page.locator('#scene-title')).toHaveText(scenes[3].title);
    }
  });

  // Repro: once a clip is on screen (any scene change wakes the avatar), the
  // video's intrinsic 1280x720 size pushes the page wider than the window from
  // 1101px up. The still portrait alone does not, which is why the static
  // no-sideways-scroll tests pass.
  for (const w of [1101, 1280, 1440]) {
    test(`no sideways scroll at ${w}px while an avatar clip is playing, and the avatar stays inside the window`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await goHome(page);
      await pill(page, 'Skills').click();
      await page.waitForSelector('.avatar video.show', { timeout: 15_000 });
      const r = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
        avatarRight: document.querySelector('.avatar')!.getBoundingClientRect().right,
        vw: innerWidth,
      }));
      expect(r.sw, 'scrollWidth').toBeLessThanOrEqual(r.cw);
      expect(r.avatarRight, 'avatar right edge').toBeLessThanOrEqual(r.vw);
    });
  }

  for (const hash of ['about', 'work', 'skills', 'more', 'contact']) {
    test(`deep link /#${hash} lands on its section, clear of the sticky header`, async ({ page }) => {
      await page.goto(`/#${hash}`);
      await page.waitForFunction(() => typeof (window as unknown as Win).showScene === 'function');
      await page.waitForTimeout(400);
      const { top, headerBottom } = await page.evaluate((id) => {
        const el = document.getElementById(id)!;
        return { top: el.getBoundingClientRect().top, headerBottom: document.querySelector('header')!.getBoundingClientRect().bottom };
      }, hash);
      expect(top).toBeGreaterThanOrEqual(headerBottom - 1);
      expect(top).toBeLessThan(400);
    });
  }

  test('an unknown hash stays on the homepage', async ({ page }) => {
    await goHome(page, '#does-not-exist');
    expect(new URL(page.url()).pathname).toBe('/');
  });

  test('legacy #selected-work lands on /projects and keeps the hash', async ({ page }) => {
    await page.goto('/#selected-work');
    await expect(page).toHaveURL(/\/projects#selected-work$/);
    await expect(page.locator('#selected-work')).toBeVisible();
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });

  test('the Intro scene and every section below it are rendered and readable', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText(`${bio.name}, ${bio.role}`);
    await expect(page.locator('#scene-title')).toHaveText(scenes[0].title);
    await expect(page.locator('.bubble')).toContainText(scenes[0].avatarLine);
    await expect(page.getByRole('link', { name: 'Download CV' }).first()).toBeVisible();
    for (const id of ['about', 'work', 'skills', 'more', 'contact']) {
      const sec = page.locator(`main #${id}`);
      await expect(sec, id).toHaveCount(1);
      await sec.scrollIntoViewIfNeeded();
      await expect(sec.locator('h2').first(), id).toBeVisible();
      expect((await sec.innerText()).trim().length, id).toBeGreaterThan(40);
    }
    for (const p of projects.filter((p) => p.placement === 'featured')) await expect(page.locator('#work')).toContainText(p.title);
    await expect(page.locator('form[name="contact"]')).toBeVisible();
  });

  test('the hero is not stuck: the page scrolls past it to the sections', async ({ page }) => {
    await page.goto('/');
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(h).toBeGreaterThan(1600);
  });
});

test.describe('avatar failures', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('when every clip 404s the still portrait stays visible and no broken video covers it', async ({ page }) => {
    await page.route('**/avatar/*.mp4', (r) => r.fulfill({ status: 404, body: 'nope' }));
    await goHome(page);
    await pill(page, 'About').click();
    await pill(page, 'Skills').click();
    await page.waitForTimeout(1500);
    await expect(page.getByRole('img', { name: 'William Nasoni, illustrated portrait' })).toBeVisible();
    const shown = await page.locator('.avatar video').evaluateAll((vs) =>
      vs.filter((v) => v.classList.contains('show')).map((v) => (v as HTMLVideoElement).videoWidth),
    );
    for (const w of shown) expect(w, 'a visible video with no frames hides the portrait').toBeGreaterThan(0);
  });

  test('when the wake clip fails the avatar does not stay in "wake" forever', async ({ page }) => {
    await page.route('**/avatar/*.mp4', (r) => r.fulfill({ status: 404, body: 'nope' }));
    await goHome(page);
    await pill(page, 'About').click();
    await expect.poll(() => page.locator('.avatar').getAttribute('data-state'), { timeout: 5000 }).not.toBe('wake');
  });

  test('a failed clip does not stop later scene changes from working', async ({ page }) => {
    await page.route('**/avatar/*.mp4', (r) => r.fulfill({ status: 404, body: 'nope' }));
    await goHome(page);
    for (const s of scenes) {
      await pill(page, s.label).click();
      await expect(page.locator('.bubble')).toHaveText(s.avatarLine);
    }
  });

  test('when play() is refused (iPhone Low Power Mode) the avatar leaves "wake" and no paused frame covers the still (F2)', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = function () {
        return Promise.reject(new DOMException('play() refused', 'NotAllowedError'));
      };
    });
    await goHome(page);
    await pill(page, 'About').click();
    await expect.poll(() => page.locator('.avatar').getAttribute('data-state'), { timeout: 6000 }).not.toBe('wake');
    await expect(page.locator('.avatar video.show')).toHaveCount(0);
    await expect(page.getByRole('img', { name: 'William Nasoni, illustrated portrait' })).toBeVisible();
    await pill(page, 'Skills').click();
    await expect(page.locator('.bubble')).toHaveText(scenes[3].avatarLine);
  });

  test('when a clip request never answers the avatar leaves "wake" after the clip timeout and shows the still (F2)', async ({ page }) => {
    await page.route('**/avatar/*.mp4', () => {}); // never answered
    await goHome(page);
    await pill(page, 'About').click();
    await expect(page.locator('.avatar')).toHaveAttribute('data-state', 'wake');
    await expect.poll(() => page.locator('.avatar').getAttribute('data-state'), { timeout: 15_000 }).not.toBe('wake');
    await expect(page.locator('.avatar video.show')).toHaveCount(0);
    await expect(page.getByRole('img', { name: 'William Nasoni, illustrated portrait' })).toBeVisible();
  });

  test('a failed first load does not freeze the hero page itself', async ({ page }) => {
    await page.route('**/avatar/*.mp4', (r) => r.abort());
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await goHome(page);
    await pill(page, 'Contact').click();
    await expect(page.locator('#scene-title')).toHaveText(scenes[4].title);
    expect(errors).toEqual([]);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('never requests a clip, across scene changes, API calls and a long wait', async ({ page }) => {
      const clips: string[] = [];
      page.on('request', (r) => /\/avatar\/.*\.mp4/.test(r.url()) && clips.push(r.url()));
      await goHome(page);
      await pill(page, 'About').click();
      await page.evaluate(() => (window as unknown as Win).showProject!('tmis'));
      await page.evaluate(() => (window as unknown as Win).showScene!('contact'));
      await page.waitForTimeout(2500);
      expect(clips).toEqual([]);
      expect(await page.locator('.avatar video.show').count()).toBe(0);
    });

    test('scenes still change', async ({ page }) => {
      await goHome(page);
      await pill(page, 'Skills').click();
      await expect(page.locator('#scene-title')).toHaveText(scenes[3].title);
    });
  });

  test('falls asleep after 60 s with nothing happening, and activity resets the timer', async ({ browser }) => {
    // Reduced motion + a fake clock: the 1.6 s clip stand-in and the 60 s timer run instantly.
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.clock.install();
    await page.goto('/');
    await page.waitForFunction(() => typeof (window as unknown as Win).showScene === 'function');
    const state = () => page.locator('.avatar').getAttribute('data-state');
    await pill(page, 'About').click();
    await page.clock.runFor(2000);
    expect(['idle', 'present']).toContain(await state());
    await page.clock.runFor(50_000);
    expect(await state()).not.toBe('sleep');
    await pill(page, 'Skills').click(); // activity at ~52 s
    await page.clock.runFor(30_000); // 82 s overall, 30 s since activity
    expect(await state()).not.toBe('sleep');
    await page.clock.runFor(31_000); // 61 s since activity
    expect(await state()).toBe('sleep');
    await pill(page, 'Contact').click();
    await page.clock.runFor(2000);
    expect(await state()).not.toBe('sleep');
    await ctx.close();
  });
});

test.describe('avatar clips and data use (F3)', () => {
  const clipRequests = (page: Page) => {
    const clips: string[] = [];
    page.on('request', (r) => /\/avatar\/.*\.mp4/.test(r.url()) && clips.push(r.url()));
    return clips;
  };

  test('390x844: no clip is requested on page load, only after the first interaction', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const clips = clipRequests(page);
    await goHome(page);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    expect(clips, 'clips before any interaction').toEqual([]);
    await expect(page.getByRole('img', { name: 'William Nasoni, illustrated portrait' })).toBeVisible();
    await pill(page, 'About').click();
    await expect.poll(() => clips.length, { timeout: 5000 }).toBeGreaterThan(0);
  });

  test('a deep link that scrolls the page on load requests no clip by itself', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const clips = clipRequests(page);
    await goHome(page, '#work');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    expect(clips).toEqual([]);
  });

  test('Save-Data: no clip is ever requested, scenes still change', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, 'connection', { configurable: true, get: () => ({ saveData: true }) });
    });
    const clips = clipRequests(page);
    await goHome(page);
    for (const s of scenes) {
      await pill(page, s.label).click();
      await expect(page.locator('.bubble')).toHaveText(s.avatarLine);
    }
    await page.waitForTimeout(2000);
    expect(clips).toEqual([]);
    await expect(page.locator('.avatar video.show')).toHaveCount(0);
  });

  test('the clip that fades out is paused, so only the visible clip plays', async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1280, height: 800 });
    await goHome(page);
    const shown = () => page.locator('.avatar video.show').evaluateAll((vs) => vs.map((v) => (v as HTMLVideoElement).currentSrc.split('/').pop()));
    await pill(page, 'About').click();
    // wake → present → idle (loops). Then a new scene presents over the looping idle.
    await expect.poll(() => page.locator('.avatar').getAttribute('data-state'), { timeout: 30_000 }).toBe('idle');
    await expect.poll(shown, { timeout: 10_000 }).toEqual(['idle.mp4']);
    await pill(page, 'Skills').click();
    await expect.poll(shown, { timeout: 10_000 }).toEqual(['present.mp4']);
    await page.waitForTimeout(1200); // the 0.45 s crossfade is over
    const hidden = await page.locator('.avatar video:not(.show)').evaluateAll((vs) => vs.map((v) => ({ src: (v as HTMLVideoElement).currentSrc.split('/').pop(), paused: (v as HTMLVideoElement).paused })));
    expect(hidden).toEqual([{ src: 'idle.mp4', paused: true }]);
  });

  test('a new clip that starts within the 0.5 s crossfade is not paused by the old clip\'s timer (N3)', async ({ page }) => {
    test.setTimeout(60_000);
    // play() resolves 700 ms after playback starts, so the next clip is still
    // starting on the faded-out element when its 0.5 s pause timer fires.
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        return play.call(this).then(() => new Promise<void>((r) => setTimeout(r, 700)));
      };
    });
    await page.setViewportSize({ width: 1280, height: 800 });
    await goHome(page);
    const shown = () => page.locator('.avatar video.show').evaluateAll((vs) => vs.map((v) => ({ src: (v as HTMLVideoElement).currentSrc.split('/').pop(), paused: (v as HTMLVideoElement).paused })));
    await pill(page, 'About').click();
    await expect.poll(() => page.locator('.avatar').getAttribute('data-state'), { timeout: 30_000 }).toBe('idle');
    await expect.poll(shown, { timeout: 10_000 }).toEqual([{ src: 'idle.mp4', paused: false }]);
    await pill(page, 'Skills').click(); // present on the other element; idle's pause timer starts when it shows
    await expect.poll(shown, { timeout: 10_000, intervals: [20] }).toEqual([{ src: 'present.mp4', paused: false }]);
    await pill(page, 'Contact').click(); // present again, on the element the timer is about to pause
    await page.waitForTimeout(1500);
    expect(await shown()).toEqual([{ src: 'present.mp4', paused: false }]);
  });

  test('when a clip fails, the clip it was replacing is hidden and paused too', async ({ page }) => {
    test.setTimeout(60_000);
    await page.route('**/avatar/present.mp4', (r) => r.fulfill({ status: 404, body: 'nope' }));
    await page.setViewportSize({ width: 1280, height: 800 });
    await goHome(page);
    const videos = () => page.locator('.avatar video').evaluateAll((vs) => vs.map((v) => ({ src: (v as HTMLVideoElement).currentSrc.split('/').pop(), show: v.classList.contains('show'), paused: (v as HTMLVideoElement).paused })));
    await pill(page, 'About').click(); // wake → present (fails) → idle
    await expect.poll(async () => (await videos()).filter((v) => v.show), { timeout: 30_000 }).toEqual([{ src: 'idle.mp4', show: true, paused: false }]);
    await pill(page, 'Skills').click(); // present fails again while idle is on screen
    await expect.poll(async () => (await videos()).filter((v) => v.show).length).toBe(0);
    await page.waitForTimeout(300);
    for (const v of await videos()) expect(v, 'hidden clip still playing').toMatchObject({ show: false, paused: true });
  });
});

const SHORT: [number, number][] = [
  [320, 640], // flagged by the developer
  [320, 568],
  [390, 667],
  [1280, 650],
];

test.describe('short viewports: Intro actions stay on screen', () => {
  for (const [w, h] of SHORT) {
    test(`${w}x${h}: all Intro buttons are inside the first screen`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await goHome(page);
      const boxes = await page.locator('.scene-copy .actions .btn').evaluateAll((els) =>
        els.map((e) => ({ name: (e.textContent ?? '').trim(), bottom: e.getBoundingClientRect().bottom, vh: innerHeight })),
      );
      expect(boxes.length).toBeGreaterThanOrEqual(3);
      for (const b of boxes) expect(b.bottom, `${b.name} bottom edge vs ${b.vh}px viewport`).toBeLessThanOrEqual(b.vh);
    });
  }

  for (const [w, h] of SHORT) {
    test(`${w}x${h}: the last element of every scene is inside the viewport`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await goHome(page);
      for (const s of scenes) {
        await pill(page, s.label).click();
        await expect(page.locator('#scene-title')).toHaveText(s.title);
        await page.waitForTimeout(250);
        const r = await page.evaluate(() => {
          const inner = document.querySelector('.scene-inner') as HTMLElement;
          const last = inner.lastElementChild as HTMLElement;
          return { bottom: last.getBoundingClientRect().bottom, vh: innerHeight };
        });
        expect(r.bottom, `${s.id}: content bottom vs ${r.vh}px viewport`).toBeLessThanOrEqual(r.vh);
      }
    });
  }
});

test.describe('no sideways scroll at more widths', () => {
  for (const width of [320, 390, 768, 1100, 1280, 1440]) {
    for (const path of ['/', '/projects']) {
      test(`${path} at ${width}px after switching every scene`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await goHome(page);
        if (path === '/') for (const s of scenes) await pill(page, s.label).click();
        else await page.goto(path);
        const { sw, cw, wide } = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
          wide: [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.pills, .hp, .sr-only')).length,
        }));
        expect(sw).toBeLessThanOrEqual(cw);
        expect(wide, 'elements poking past the right edge outside the pills row').toBe(0);
      });
    }
  }
});

test.describe('accessibility', () => {
  for (const path of ['/', '/projects']) {
    test(`${path}: one h1, the four landmarks, skip link first`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByRole('banner')).toHaveCount(1);
      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(page.getByRole('contentinfo')).toHaveCount(1);
      expect(await page.getByRole('navigation').count()).toBeGreaterThanOrEqual(1);
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: /skip/i })).toBeFocused();
      expect(await page.locator('h2').count()).toBeGreaterThan(1);
    });
  }

  test('headings never skip a level', async ({ page }) => {
    for (const path of ['/', '/projects']) {
      await page.goto(path);
      const levels = await page.locator('h1,h2,h3,h4,h5,h6').evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
      for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `${path} heading ${i}`).toBeLessThanOrEqual(1);
    }
  });

  test('every Ask button is named with its project title and the names are unique', async ({ page }) => {
    await goHome(page);
    const names = await page.getByRole('button', { name: /^Ask me about it/ }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? e.textContent!.replace(/\s+/g, ' ').trim()));
    const featured = projects.filter((p) => p.placement === 'featured');
    expect(names).toHaveLength(featured.length);
    expect(new Set(names).size).toBe(names.length);
    for (const p of featured) expect(names.some((n) => n.includes(p.title)), p.title).toBe(true);
  });

  for (const [w, h] of [[1280, 800], [390, 844]] as const) {
    test(`${w}x${h}: tabbing through the whole page never leaves focus under the sticky header (2.4.11)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await goHome(page);
      const bad: string[] = [];
      let seen = 0;
      for (let i = 0; i < 160; i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(30);
        const r = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const b = el.getBoundingClientRect();
          if (el.closest('header') || el.classList.contains('skip')) return { name: 'header', top: 999, bottom: 0, header: 0, vh: 9999 }; // inside the header itself: fine
          return { name: `${el.tagName}.${el.className} ${(el.textContent ?? '').trim().slice(0, 30)}`, top: b.top, bottom: b.bottom, header: document.querySelector('header')!.getBoundingClientRect().bottom, vh: innerHeight };
        });
        if (!r) break;
        seen++;
        if (r.top < r.header - 1 || r.bottom > r.vh + 1) bad.push(`${r.name} top=${Math.round(r.top)} header=${Math.round(r.header)} bottom=${Math.round(r.bottom)} vh=${r.vh}`);
      }
      expect(seen).toBeGreaterThan(20);
      expect(bad).toEqual([]);
    });
  }

  const targetSizes = (page: Page) =>
    page.evaluate(() => {
      const box = (e: HTMLElement) => e.getBoundingClientRect();
      const name = (e: HTMLElement) => `${e.tagName}.${e.className} ${(e.textContent ?? '').trim().slice(0, 24)}`;
      const small = [...document.querySelectorAll<HTMLElement>('button, input:not([type=hidden]), textarea, nav a, .btn, .pill')]
        .filter((e) => !e.closest('.hp') && !e.classList.contains('skip'))
        .map((e) => ({ n: name(e), w: box(e).width, h: box(e).height }))
        .filter((x) => x.w > 0 && (x.w < 24 || x.h < 24)); // w=0: collapsed menu items
      const short = [...document.querySelectorAll<HTMLElement>('.pill, .btn, form button')]
        .map((e) => ({ n: name(e), h: box(e).height }))
        .filter((x) => x.h < 44);
      return { small, short };
    });

  test('interactive controls are at least 24x24 CSS px (2.5.8), and 44px high on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await goHome(page);
    const { small, short } = await targetSizes(page);
    expect(small).toEqual([]);
    expect(short, 'phone targets under 44px high').toEqual([]);
  });

  for (const [w, h] of [[390, 667], [320, 568]] as const) {
    for (const label of ['Intro', 'Projects', 'Contact']) {
      test(`${w}x${h} ${label} scene: controls at least 24x24, buttons and pills 44px high (F8)`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: h });
        await goHome(page);
        await pill(page, label).click();
        await expect(pill(page, label)).toHaveAttribute('aria-current', 'true');
        await page.waitForTimeout(500);
        const { small, short } = await targetSizes(page);
        expect(small).toEqual([]);
        expect(short, 'phone targets under 44px high').toEqual([]);
      });
    }
  }

  test('form fields have labels and every error is announced via aria-describedby', async ({ page }) => {
    await goHome(page);
    for (const id of ['f-name', 'f-email', 'f-msg']) {
      const label = await page.locator(`label[for="${id}"]`).count();
      expect(label, id).toBe(1);
    }
    await page.getByRole('button', { name: 'Send message' }).click();
    for (const id of ['f-name', 'f-email', 'f-msg']) {
      const d = await page.locator(`#${id}`).getAttribute('aria-describedby');
      await expect(page.locator(`#${d}`)).not.toBeEmpty();
    }
  });
});

test.describe('contact form', () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  const send = (page: Page) => page.getByRole('button', { name: /Send message|Sending/ });
  const fill = async (page: Page, v: { name?: string; email?: string; message?: string }) => {
    if (v.name !== undefined) await page.locator('#f-name').fill(v.name);
    if (v.email !== undefined) await page.locator('#f-email').fill(v.email);
    if (v.message !== undefined) await page.locator('#f-msg').fill(v.message);
  };

  test('whitespace-only name and message are refused', async ({ page }) => {
    let posted = 0;
    await page.route('**/__forms.html', (r) => (r.request().method() === 'POST' ? (posted++, r.fulfill({ status: 200, body: 'ok' })) : r.continue()));
    await goHome(page);
    await fill(page, { name: '   ', email: 'a@b.co', message: '\n \t' });
    await send(page).click();
    await expect(page.locator('#f-name-error')).toHaveText('Enter your name');
    await expect(page.locator('#f-msg-error')).toHaveText('Write a message');
    expect(posted).toBe(0);
  });

  for (const bad of ['plain', 'a@b', '@x.com', 'a b@c.de', 'a@b@c.de', 'a@.', '<script>@x.y z']) {
    test(`invalid email ${JSON.stringify(bad)} is refused and focuses the email field`, async ({ page }) => {
      let posted = 0;
      await page.route('**/__forms.html', (r) => (r.request().method() === 'POST' ? (posted++, r.fulfill({ status: 200, body: 'ok' })) : r.continue()));
      await goHome(page);
      await fill(page, { name: 'Ada', email: bad, message: 'Hello' });
      await send(page).click();
      await expect(page.locator('#f-email-error')).toHaveText('Enter an email like name@example.com');
      await expect(page.locator('#f-email')).toBeFocused();
      expect(posted).toBe(0);
    });
  }

  test('typing in a field clears only that field\'s error', async ({ page }) => {
    await goHome(page);
    await send(page).click();
    await page.locator('#f-name').fill('Ada');
    await expect(page.locator('#f-name-error')).toHaveCount(0);
    await expect(page.locator('#f-email-error')).toBeVisible();
    await expect(page.locator('#f-msg-error')).toBeVisible();
  });

  test('honeypot exists, is hidden from sight, the keyboard and screen readers, and is not in the tab order', async ({ page }) => {
    await goHome(page);
    const hp = page.locator('form[name="contact"] input[name="bot-field"]');
    await expect(hp).toHaveCount(1);
    await expect(hp).not.toBeInViewport();
    expect(await hp.getAttribute('tabindex')).toBe('-1');
    expect(await hp.evaluate((e) => e.closest('[aria-hidden="true"]') !== null)).toBe(true);
    expect(await hp.evaluate((e) => { const b = e.getBoundingClientRect(); return b.right <= 0 || b.left >= innerWidth || b.width <= 1; })).toBe(true);
    await page.locator('#f-email').focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => (document.activeElement as HTMLInputElement).name)).not.toBe('bot-field');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => (document.activeElement as HTMLInputElement).name)).not.toBe('bot-field');
  });

  test('a filled honeypot sends nothing and shows no success message', async ({ page }) => {
    let posted = 0;
    await page.route('**/__forms.html', (r) => (r.request().method() === 'POST' ? (posted++, r.fulfill({ status: 200, body: 'ok' })) : r.continue()));
    await goHome(page);
    await page.locator('input[name="bot-field"]').fill('i am a bot', { force: true });
    await fill(page, { name: 'Bot', email: 'bot@spam.example', message: 'buy now' });
    await send(page).click();
    await page.waitForTimeout(500);
    expect(posted).toBe(0);
    await expect(page.locator('.form-status')).toBeEmpty();
  });

  test('a valid submit posts urlencoded form-name + fields to /__forms.html, clears the form and says thanks', async ({ page }) => {
    let body = '';
    let type = '';
    await page.route('**/__forms.html', async (r) => {
      const req = r.request();
      if (req.method() !== 'POST') return r.continue();
      body = req.postData() ?? '';
      type = req.headers()['content-type'] ?? '';
      await r.fulfill({ status: 200, body: 'ok' });
    });
    await goHome(page);
    const msg = 'Line 1 & <b>bold</b>\n"quoted" 100% ünïcode ✓ =+';
    await fill(page, { name: 'Ada Lovelace', email: 'ada@example.com', message: msg });
    await send(page).click();
    await expect(page.locator('.form-status')).toContainText('Thanks');
    expect(type).toContain('application/x-www-form-urlencoded');
    const p = new URLSearchParams(body);
    expect(Object.fromEntries(p)).toEqual({ 'form-name': 'contact', 'bot-field': '', name: 'Ada Lovelace', email: 'ada@example.com', message: msg });
    await expect(page.locator('#f-name')).toHaveValue('');
    await expect(page.locator('#f-msg')).toHaveValue('');
    expect(await page.locator('.form-status b').count(), 'message must not be injected as HTML').toBe(0);
  });

  test('posts trimmed values: spaces around the name, email and message are not sent (F12)', async ({ page }) => {
    let body = '';
    await page.route('**/__forms.html', async (r) => {
      if (r.request().method() !== 'POST') return r.continue();
      body = r.request().postData() ?? '';
      await r.fulfill({ status: 200, body: 'ok' });
    });
    await goHome(page);
    await fill(page, { name: '  Ada Lovelace  ', email: ' ada@example.com  ', message: '\n  Hello,\n  there  \n' });
    await send(page).click();
    await expect(page.locator('.form-status')).toContainText('Thanks');
    const p = Object.fromEntries(new URLSearchParams(body));
    expect(p).toMatchObject({ name: 'Ada Lovelace', email: 'ada@example.com', message: 'Hello,\n  there' });
  });

  test('a network failure shows an error, keeps every field, and lets the visitor retry', async ({ page }) => {
    let fail = true;
    let posts = 0;
    await page.route('**/__forms.html', (r) => {
      if (r.request().method() !== 'POST') return r.continue();
      posts++;
      return fail ? r.abort('internetdisconnected') : r.fulfill({ status: 200, body: 'ok' });
    });
    await goHome(page);
    await fill(page, { name: 'Ada', email: 'ada@example.com', message: 'Please keep this text' });
    await send(page).click();
    await expect(page.locator('.form-status')).toContainText('Something went wrong');
    await expect(page.locator('.form-status')).toHaveAttribute('data-kind', 'error');
    await expect(page.locator('#f-name')).toHaveValue('Ada');
    await expect(page.locator('#f-email')).toHaveValue('ada@example.com');
    await expect(page.locator('#f-msg')).toHaveValue('Please keep this text');
    await expect(send(page)).toBeEnabled();
    expect(await page.getByRole('link', { name: bio.email }).first().getAttribute('href')).toBe(`mailto:${bio.email}`);
    fail = false;
    await send(page).click();
    await expect(page.locator('.form-status')).toContainText('Thanks');
    expect(posts).toBe(2);
  });

  test('a POST that never answers times out after 15 s: error shown, fields kept, button enabled again (F4)', async ({ page }) => {
    await page.clock.install();
    await page.route('**/__forms.html', (r) => (r.request().method() === 'POST' ? undefined : r.continue())); // POST hangs
    await goHome(page);
    await fill(page, { name: 'Ada', email: 'ada@example.com', message: 'Please keep this text' });
    await send(page).click();
    await expect(page.getByRole('button', { name: /Sending/ })).toBeDisabled();
    await page.clock.runFor(14_000);
    await expect(page.getByRole('button', { name: /Sending/ })).toBeDisabled();
    await page.clock.runFor(1_500);
    await expect(page.locator('.form-status')).toContainText('Something went wrong');
    await expect(page.locator('.form-status')).toHaveAttribute('data-kind', 'error');
    await expect(page.getByRole('button', { name: 'Send message' })).toBeEnabled();
    await expect(page.locator('#f-name')).toHaveValue('Ada');
    await expect(page.locator('#f-email')).toHaveValue('ada@example.com');
    await expect(page.locator('#f-msg')).toHaveValue('Please keep this text');
  });

  test.describe('without AbortSignal.timeout (Safari/iOS before 16) (N1)', () => {
    // Runs after page.clock.install(), which would otherwise put a fake one back.
    const removeTimeout = (page: Page) =>
      page.addInitScript(() => {
        delete (AbortSignal as unknown as { timeout?: unknown }).timeout;
      });

    test('a valid submit is still sent and says thanks', async ({ page }) => {
      await removeTimeout(page);
      let posts = 0;
      await page.route('**/__forms.html', (r) => (r.request().method() === 'POST' ? (posts++, r.fulfill({ status: 200, body: 'ok' })) : r.continue()));
      await goHome(page);
      expect(await page.evaluate(() => typeof (AbortSignal as unknown as { timeout?: unknown }).timeout)).toBe('undefined');
      await fill(page, { name: 'Ada', email: 'ada@example.com', message: 'Hello' });
      await send(page).click();
      await expect(page.locator('.form-status')).toContainText('Thanks');
      expect(posts).toBe(1);
    });

    test('a POST that never answers still times out after 15 s', async ({ page }) => {
      await page.clock.install();
      await removeTimeout(page);
      await page.route('**/__forms.html', (r) => (r.request().method() === 'POST' ? undefined : r.continue()));
      await goHome(page);
      expect(await page.evaluate(() => typeof (AbortSignal as unknown as { timeout?: unknown }).timeout)).toBe('undefined');
      await fill(page, { name: 'Ada', email: 'ada@example.com', message: 'Hello' });
      await send(page).click();
      await page.clock.runFor(14_000);
      await expect(page.getByRole('button', { name: /Sending/ })).toBeDisabled();
      await page.clock.runFor(1_500);
      await expect(page.locator('.form-status')).toContainText('Something went wrong');
      await expect(page.getByRole('button', { name: 'Send message' })).toBeEnabled();
    });
  });

  for (const status of [400, 404, 500, 503]) {
    test(`an HTTP ${status} answer is treated as a failure, not success`, async ({ page }) => {
      await page.route('**/__forms.html', (r) => (r.request().method() === 'POST' ? r.fulfill({ status, body: 'x' }) : r.continue()));
      await goHome(page);
      await fill(page, { name: 'Ada', email: 'ada@example.com', message: 'Hello' });
      await send(page).click();
      await expect(page.locator('.form-status')).toContainText('Something went wrong');
      await expect(page.locator('#f-msg')).toHaveValue('Hello');
    });
  }

  test('while sending the button is disabled and reads "Sending…", so a double click posts once', async ({ page }) => {
    let posts = 0;
    await page.route('**/__forms.html', async (r) => {
      if (r.request().method() !== 'POST') return r.continue();
      posts++;
      await new Promise((res) => setTimeout(res, 800));
      await r.fulfill({ status: 200, body: 'ok' });
    });
    await goHome(page);
    await fill(page, { name: 'Ada', email: 'ada@example.com', message: 'Hello' });
    await send(page).dblclick();
    await expect(page.getByRole('button', { name: /Sending/ })).toBeDisabled();
    await expect(page.locator('.form-status')).toContainText('Thanks');
    expect(posts).toBe(1);
  });

  test('a very long message is sent whole', async ({ page }) => {
    let len = 0;
    await page.route('**/__forms.html', (r) => {
      if (r.request().method() !== 'POST') return r.continue();
      len = new URLSearchParams(r.request().postData() ?? '').get('message')!.length;
      return r.fulfill({ status: 200, body: 'ok' });
    });
    await goHome(page);
    await fill(page, { name: 'Ada', email: 'ada@example.com', message: 'x'.repeat(20000) });
    await send(page).click();
    await expect(page.locator('.form-status')).toContainText('Thanks');
    expect(len).toBe(20000);
  });
});

test.describe('links and third parties', () => {
  test('every target=_blank link on both pages has rel noopener and noreferrer, and external links are https', async ({ page }) => {
    for (const path of ['/', '/projects']) {
      await page.goto(path);
      const links = await page.locator('a[href]').evaluateAll((as) =>
        as.map((a) => ({ href: (a as HTMLAnchorElement).href, target: a.getAttribute('target'), rel: a.getAttribute('rel') ?? '', raw: a.getAttribute('href')! })),
      );
      for (const l of links) {
        const external = /^https?:/.test(l.raw) && !l.raw.startsWith('http://127.0.0.1');
        if (external) expect(l.raw, `${path} ${l.href}`).toMatch(/^https:\/\//);
        if (l.target === '_blank' || external) {
          expect(l.rel, `${path} ${l.href}`).toContain('noopener');
          expect(l.rel, `${path} ${l.href}`).toContain('noreferrer');
        }
        expect(l.raw, `${path}`).not.toMatch(/^\s*javascript:/i);
      }
      expect(links.filter((l) => l.target === '_blank').length).toBeGreaterThan(0);
    }
  });

  test('all five legacy anchors land on /projects with the hash and the section exists', async ({ page }) => {
    for (const id of ['experience', 'industries', 'capabilities', 'showcase', 'selected-work']) {
      await page.goto(`/#${id}`);
      await expect(page).toHaveURL(new RegExp(`/projects#${id}$`));
      await expect(page.locator(`main #${id}`)).toHaveCount(1);
    }
  });

  test('the browser makes no request to any host other than the site itself, on either page', async ({ page }) => {
    const hosts = new Set<string>();
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (/^https?:$/.test(u.protocol)) hosts.add(u.host);
    });
    await goHome(page);
    await pill(page, 'Contact').click();
    await page.goto('/projects');
    await page.waitForLoadState('networkidle');
    expect([...hosts].filter((h) => h !== '127.0.0.1:4321')).toEqual([]);
  });

  test('fonts come from the site (no fonts.googleapis.com / fonts.gstatic.com in the HTML or CSS)', async ({ request }) => {
    for (const path of ['/', '/projects']) {
      const html = await (await request.get(path)).text();
      expect(html).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
      for (const href of html.match(/\/_next\/static\/css\/[^"']+\.css/g) ?? []) {
        expect(await (await request.get(href)).text(), href).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
      }
    }
  });
});
