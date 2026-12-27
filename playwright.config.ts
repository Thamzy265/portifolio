import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { defineConfig } from '@playwright/test';

// Use the Chromium already cached on this machine (see docs/PLAN.md, Team setup);
// PW_CHROMIUM overrides it, and Playwright's own browser is used if neither exists.
const cached = `${homedir()}/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`;
const executablePath = process.env.PW_CHROMIUM || (existsSync(cached) ? cached : undefined);
const PORT = 4321;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    browserName: 'chromium',
    launchOptions: { executablePath },
  },
  // Needs `npm run build` first (the check command runs it before npm test).
  webServer: {
    command: `node scripts/serve-out.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
  },
});
