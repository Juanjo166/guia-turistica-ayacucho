import { defineConfig, devices } from '@playwright/test'

const rawBaseURL = process.env.PRODUCTION_BASE_URL

if (!rawBaseURL) {
  throw new Error('Define PRODUCTION_BASE_URL con el origen HTTPS canónico antes de ejecutar los smoke tests.')
}

const parsedBaseURL = new URL(rawBaseURL)
if (parsedBaseURL.protocol !== 'https:' || parsedBaseURL.username || parsedBaseURL.password || parsedBaseURL.search || parsedBaseURL.hash) {
  throw new Error('PRODUCTION_BASE_URL debe ser un origen HTTPS sin credenciales, query ni fragmento.')
}
if (['localhost', '127.0.0.1', '::1'].includes(parsedBaseURL.hostname)) {
  throw new Error('La suite productiva no admite una URL local.')
}

const baseURL = parsedBaseURL.origin

export default defineConfig({
  testDir: './tests/production',
  globalSetup: './tests/production/global-setup.js',
  outputDir: './test-results/production-smoke',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: true,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report/production-smoke', open: 'never' }]],
  use: {
    baseURL,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
