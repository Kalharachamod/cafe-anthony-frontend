// ---------------------------------------------------------------
//  End-to-end tests (B12). Needs the backend running first:
//    backend folder:  docker compose up -d  and  ./mvnw spring-boot:run
//    here:            npm run test:e2e
//  The website dev server is started automatically if it isn't running.
//  Admin checks need a staff login: set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD
//  (they're skipped otherwise).
// ---------------------------------------------------------------
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  workers: 1, // the tests share the backend's data
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_SITE_URL ?? 'http://localhost:5173',
    // the installed Chrome locally; CI installs Playwright's Chromium
    channel: process.env.CI ? undefined : 'chrome',
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
