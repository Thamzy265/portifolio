// Tester: the re-encoded avatar clips (960x540, video-only, 240 frames / 10.000 s) really
// decode and play in Chromium, and the state machine still runs on them.
import { expect, test, type Page } from '@playwright/test';

type Win = { showScene?: (id: unknown) => unknown };
const CLIPS = ['sleep', 'wake', 'idle', 'talk', 'present'];
const pill = (page: Page, label: string) => page.getByRole('group', { name: 'Scenes' }).getByRole('button', { name: label, exact: true });
const state = (page: Page) => page.locator('.avatar').getAttribute('data-state');

async function goHome(page: Page) {
  await page.goto('/');
  await page.waitForFunction(() => typeof (window as unknown as Win).showScene === 'function');
}

test.describe('avatar clips decode and play', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  // The talk clip has no UI trigger until the Phase 4 chat, so every clip is played the
  // same way here: a detached <video> on the same origin, muted, as the avatar uses it.
  for (const name of CLIPS) {
    test(`${name}.mp4 decodes at 960x540, is 10 s and its time advances`, async ({ page }) => {
      await goHome(page);
      const r = await page.evaluate(async (clip) => {
        const v = document.createElement('video');
        v.muted = true;
        v.playsInline = true;
        v.src = `/avatar/${clip}.mp4`;
        const errors: string[] = [];
        v.addEventListener('error', () => errors.push(String(v.error?.code)));
        document.body.appendChild(v);
        await new Promise<void>((res, rej) => {
          v.addEventListener('canplay', () => res(), { once: true });
          v.addEventListener('error', () => rej(new Error('media error ' + v.error?.code)), { once: true });
          v.load();
        });
        await v.play();
        const t0 = v.currentTime;
        // poll for progress instead of a fixed wait: a slow runner needs longer, a fast one less
        const deadline = performance.now() + 5000;
        while (v.currentTime - t0 < 0.5 && performance.now() < deadline) await new Promise((res) => setTimeout(res, 50));
        const out = {
          w: v.videoWidth,
          h: v.videoHeight,
          duration: v.duration,
          readyState: v.readyState,
          advanced: v.currentTime - t0,
          paused: v.paused,
          errors,
        };
        v.remove();
        return out;
      }, name);
      expect(r.errors).toEqual([]);
      expect([r.w, r.h]).toEqual([960, 540]);
      expect(r.duration).toBeCloseTo(10, 2);
      expect(r.readyState).toBeGreaterThanOrEqual(3);
      expect(r.paused).toBe(false);
      expect(r.advanced, 'currentTime advanced within 5 s').toBeGreaterThanOrEqual(0.5);
    });
  }

  test('no clip is requested before the first input, then wake and present play real frames and the machine reaches idle', async ({ page }) => {
    test.setTimeout(75_000);
    const clips: string[] = [];
    const bad: string[] = [];
    page.on('request', (r) => /\/avatar\/.*\.mp4/.test(r.url()) && clips.push(r.url()));
    page.on('console', (m) => m.type() === 'error' && bad.push(m.text()));
    page.on('pageerror', (e) => bad.push(e.message));
    page.on('response', (r) => /\/avatar\//.test(r.url()) && r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
    await goHome(page);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    expect(clips, 'clip requests before any input').toEqual([]);

    await pill(page, 'About').click();
    await expect.poll(() => state(page), { timeout: 15_000 }).toBe('wake');
    // the wake clip really shows: visible, 960 wide, ready, advancing
    const shown = page.locator('.avatar video.show');
    await expect(shown).toHaveCount(1, { timeout: 10_000 });
    const a = await shown.evaluate((v: HTMLVideoElement) => ({ w: v.videoWidth, rs: v.readyState, t: v.currentTime, src: v.currentSrc }));
    expect(a.w).toBe(960);
    expect(a.rs).toBeGreaterThanOrEqual(3);
    expect(a.src).toContain('/avatar/wake.mp4');
    await page.waitForTimeout(800);
    expect(await shown.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(a.t);

    // wake ends on the 10 s boundary (no stall, no hard-coded length): present follows
    await expect.poll(() => state(page), { timeout: 30_000 }).toBe('present');
    await expect(page.locator('.avatar video.show')).toHaveCount(1);
    expect(await page.locator('.avatar video.show').evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(960);
    // ... and present ends into idle, which loops
    await expect.poll(() => state(page), { timeout: 30_000 }).toBe('idle');
    const idle = page.locator('.avatar video.show');
    await expect(idle).toHaveCount(1);
    await expect.poll(() => idle.evaluate((v: HTMLVideoElement) => v.currentSrc), { timeout: 5000 }).toContain('/avatar/idle.mp4');
    expect(await idle.evaluate((v: HTMLVideoElement) => v.loop)).toBe(true);

    expect(new Set(clips.map((u) => u.replace(/.*\//, ''))).size).toBeGreaterThanOrEqual(3); // wake, present, idle
    expect(bad, 'media/console errors').toEqual([]);
  });

  // toIdle() sets data-state="idle" before idle.mp4 is on screen: until it is, the shown video
  // is still the ended `present` clip (paused at ~10 s). So wait for the idle clip itself to be
  // shown and playing, seek 0.6 s before its end, and require the loop to actually wrap.
  for (const delayMs of [0, 1000]) {
    test(`idle loops across the 10 s boundary without ending, stalling or pausing${delayMs ? ` (idle.mp4 delayed ${delayMs} ms)` : ''}`, async ({ page }) => {
      test.setTimeout(75_000);
      if (delayMs) {
        await page.route('**/avatar/idle.mp4', async (route) => {
          await new Promise((res) => setTimeout(res, delayMs));
          await route.continue();
        });
      }
      await goHome(page);
      await pill(page, 'About').click();
      await expect.poll(() => state(page), { timeout: 60_000 }).toBe('idle');
      const shown = page.locator('.avatar video.show');
      await expect
        .poll(
          () =>
            shown.evaluateAll((vs) =>
              vs.length === 1 &&
              (vs[0] as HTMLVideoElement).currentSrc.includes('/avatar/idle.mp4') &&
              !(vs[0] as HTMLVideoElement).paused &&
              (vs[0] as HTMLVideoElement).readyState >= 3,
            ),
          { timeout: 15_000, message: 'idle.mp4 is the shown, playing clip' },
        )
        .toBe(true);
      const v = await shown.elementHandle();
      const r = await v!.evaluate(
        (el: HTMLVideoElement) =>
          new Promise<{ maxT: number; finalT: number; wrapped: boolean; paused: boolean; ended: boolean; rs: number; endedEvents: number; loop: boolean; src: string }>((res) => {
            let endedEvents = 0;
            el.addEventListener('ended', () => endedEvents++);
            el.currentTime = el.duration - 0.6; // 9.4 s: the wrap is 0.6 s away
            let maxT = el.currentTime;
            const start = performance.now();
            const done = (wrapped: boolean) =>
              res({ maxT, finalT: el.currentTime, wrapped, paused: el.paused, ended: el.ended, rs: el.readyState, endedEvents, loop: el.loop, src: el.currentSrc });
            // The loop is a seek back to 0, so readyState dips to 1 for a moment right at the wrap.
            // Sample the state once that seek has settled (up to 3 s), not in the same frame.
            const settle = (since: number) => {
              if ((!el.seeking && el.readyState >= 3) || performance.now() - since > 3000) return done(true);
              requestAnimationFrame(() => settle(since));
            };
            const tick = () => {
              const t = el.currentTime;
              if (t > maxT) maxT = t;
              // wrapped = it got past 9.5 s and then time went back down to the start
              if (maxT > 9.5 && t < maxT - 5) return settle(performance.now());
              if (performance.now() - start > 6000) return done(false);
              requestAnimationFrame(tick);
            };
            tick();
          }),
      );
      expect(r.src).toContain('/avatar/idle.mp4');
      expect(r.maxT, 'playback passed 9.5 s').toBeGreaterThan(9.5);
      expect(r.wrapped, 'currentTime went back to the start after 9.5 s').toBe(true);
      expect(r.finalT).toBeLessThan(5);
      expect(r.loop).toBe(true);
      expect(r.paused).toBe(false);
      expect(r.ended).toBe(false);
      expect(r.rs).toBeGreaterThanOrEqual(3);
      expect(r.endedEvents).toBe(0);
      expect(await state(page)).toBe('idle');
    });
  }
});
