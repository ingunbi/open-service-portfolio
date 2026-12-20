import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4180',
    trace: 'retain-on-failure',
    ...(process.env.QA_CHROME === '1' ? { channel: 'chrome' } : {}),
  },
  webServer: {
    command: 'npm start',
    url: 'http://127.0.0.1:4180',
    reuseExistingServer: false,
  },
});
