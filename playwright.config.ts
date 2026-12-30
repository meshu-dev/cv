import { defineConfig, devices } from '@playwright/test'

const sitePort = 4329
const apiPort = 4330
const siteUrl = `http://127.0.0.1:${sitePort}`
const apiUrl = `http://127.0.0.1:${apiPort}`

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: siteUrl, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Started in this order: the site reads the CV from the API while it builds
  webServer: [
    {
      command: 'node e2e/mockApi.mjs',
      url: `${apiUrl}/cv`,
      env: { MOCK_API_PORT: String(apiPort) },
      reuseExistingServer: false,
    },
    {
      // Its own output folder, so that test data never ends up in dist/, which gets deployed
      command: `npx astro build --outDir dist-e2e && npx astro preview --outDir dist-e2e --host 127.0.0.1 --port ${sitePort} --ignore-lock`,
      url: siteUrl,
      // The API and reCAPTCHA values override .env
      env: {
        // Keeps preview in the foreground, where Playwright can stop it. Without this, Astro
        // moves it to the background when an AI agent runs the tests.
        ASTRO_PREVIEW_BACKGROUND: '1',
        PORTFOLIO_API_EMAIL: 'e2e@example.com',
        PORTFOLIO_API_PASSWORD: 'not-a-real-password',
        PUBLIC_PORTFOLIO_API_URL: apiUrl,
        PUBLIC_GOOGLE_RECAPTCHA_KEY: 'e2e-site-key',
        PUBLIC_GOOGLE_RECAPTCHA_URL: `${apiUrl}/recaptcha.js`,
      },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
})
