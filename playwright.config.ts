import { defineConfig, devices } from '@playwright/test';
const chromium = process.env.PW_CHROMIUM_BINARY;
const host = 'http://127.0.0.1:3100';
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 2,
  reporter: 'list',
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: host, trace: 'retain-on-failure' },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'], launchOptions: chromium ? { executablePath: chromium } : {} },
    },
    {
      name: 'mobile-emulation',
      use: {
        ...devices['iPhone 15'],
        browserName: 'chromium',
        launchOptions: chromium ? { executablePath: chromium } : {},
      },
    },
    ...(process.env.PW_WEBKIT === '1'
      ? [{ name: 'mobile-webkit', use: { ...devices['iPhone 15'], browserName: 'webkit' as const } }]
      : []),
  ],
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 3100',
    url: host,
    reuseExistingServer: false,
    timeout: 60000,
  },
});
