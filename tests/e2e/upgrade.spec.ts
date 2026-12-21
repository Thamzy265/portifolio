// Upgrade regression locks (Next 15.1.4 -> 15.5.31): a clean console and no
// hydration warnings on both pages, route behaviour of the static server, and
// the 404 page. Passes on the pre-upgrade build too (SERVE_ROOT=<old out/>).
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/projects'];
// Unknown paths get out/404.html with status 404 (as on Netlify); it must load as cleanly as a real page.
const NOT_FOUND = ['/no-such-page', '/projects/x/y'];

for (const path of [...PAGES, ...NOT_FOUND]) {
  const expectedStatus = NOT_FOUND.includes(path) ? 404 : 200;
  test.describe(`console on ${path}`, () => {
    test('no console errors, warnings, page errors or hydration messages while loading and scrolling', async ({ page }) => {
      const bad: string[] = [];
      page.on('console', (m) => {
        // Chrome logs the 404 status of the document itself as a console error; that is the expected answer here.
        if (expectedStatus === 404 && new URL(m.location().url || 'x:').pathname === path && /Failed to load resource.*404/.test(m.text())) return;
        if (['error', 'warning'].includes(m.type())) bad.push(`${m.type()}: ${m.text()}`);
        else if (/hydrat|did not match|server rendered/i.test(m.text())) bad.push(`${m.type()}: ${m.text()}`);
      });
      page.on('pageerror', (e) => bad.push(`pageerror: ${e.message}`));
      page.on('requestfailed', (r) => {
        if (!/\.mp4/.test(r.url())) bad.push(`requestfailed: ${r.url()}`); // video aborts on navigation are not errors
      });
      const sameOrigin = new Set<string>();
      page.on('response', (r) => {
        if (r.url().startsWith('http://127.0.0.1') && r.status() >= 400 && !(r.request().isNavigationRequest() && r.status() === expectedStatus)) sameOrigin.add(`${r.status()} ${r.url()}`);
        if (!r.url().startsWith('http://127.0.0.1')) bad.push(`external request: ${r.url()}`);
      });
      const res = await page.goto(path, { waitUntil: 'networkidle' });
      expect(res!.status()).toBe(expectedStatus);
      if (expectedStatus === 404) await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);
      expect(bad).toEqual([]);
      expect([...sameOrigin]).toEqual([]);
    });

    test('every font the page uses is served from this origin as woff2', async ({ page }) => {
      const fonts: string[] = [];
      page.on('response', (r) => {
        if (r.request().resourceType() === 'font') fonts.push(`${r.status()} ${new URL(r.url()).origin}${new URL(r.url()).pathname.replace(/[^/]+$/, '')} ${r.headers()['content-type']}`);
      });
      await page.goto(path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      expect(fonts.length).toBeGreaterThan(0);
      for (const f of fonts) expect(f).toMatch(/^200 http:\/\/127\.0\.0\.1:\d+\/_next\/static\/media\/ font\/woff2$/);
    });
  });
}

test.describe('routes', () => {
  test('/projects resolves to the projects page, and /projects.html and a query string do too', async ({ page }) => {
    for (const url of ['/projects', '/projects.html', '/projects?utm=x']) {
      const res = await page.goto(url);
      expect(res!.status(), url).toBe(200);
      await expect(page.getByRole('heading', { level: 1 }), url).toBeVisible();
      expect(await page.title(), url).toBe('Selected Projects · William Nasoni');
    }
  });

  test('unknown paths, including near-misses of real routes, answer 404', async ({ request }) => {
    for (const url of ['/no-such-page', '/Projects', '/projects/x']) {
      expect((await request.get(url)).status(), url).toBe(404);
    }
  });

  test('GET /__forms.html serves the Netlify detection form, and the React form on / still carries the Netlify attributes', async ({ page, request }) => {
    const res = await request.get('/__forms.html');
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('data-netlify="true"');
    await page.goto('/');
    await expect(page.locator('form[name="contact"]')).toHaveAttribute('data-netlify', 'true');
  });

  test('sitemap.xml and robots.txt are served with sensible content types', async ({ request }) => {
    const sm = await request.get('/sitemap.xml');
    expect(sm.status()).toBe(200);
    expect(sm.headers()['content-type']).toMatch(/xml/);
    expect(await sm.text()).toContain('https://wnasoni.com/projects');
    const rb = await request.get('/robots.txt');
    expect(rb.headers()['content-type']).toMatch(/text\/plain/);
  });
});
