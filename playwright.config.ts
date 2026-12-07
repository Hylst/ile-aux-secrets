import { defineConfig, devices } from '@playwright/test'

const localURL = 'http://127.0.0.1:4174/ile-aux-secrets/'
const baseURL = process.env.E2E_BASE_URL ?? localURL

export default defineConfig({
  testDir: 'e2e',
  timeout: 240_000,
  expect: { timeout: 12_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['line'], ['html', { open: 'never' }]] : 'line',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'node scripts/serve-out.mjs out 4174',
        url: localURL,
        reuseExistingServer: true,
        timeout: 30_000,
      },
})
