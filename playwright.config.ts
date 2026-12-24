import { defineConfig, devices } from '@playwright/test';

const journey = /journey\.spec\.ts/;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4321' },
  webServer: {
    command: 'npm run preview -- --port 4321',
    url: 'http://localhost:4321',
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'android', testMatch: journey, use: { ...devices['Pixel 7'] } },
    { name: 'iphone', testMatch: journey, use: { ...devices['iPhone 13'] } },
    { name: 'tablet', testMatch: journey, use: { ...devices['iPad Mini'] } },
  ],
});
