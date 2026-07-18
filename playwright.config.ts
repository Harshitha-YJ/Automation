import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Read from default .env file
dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './tests',
  timeout: 90 * 1000, // 90 seconds timeout for potentially slow UI/network operations
  expect: {
    timeout: 10 * 1000
  },
  fullyParallel: false, // Run sequentially to avoid rate-limiting or concurrency conflicts in the community cloud
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: 1, // Single worker to avoid concurrency issues on community cloud
  reporter: [
    ['html', { open: 'never' }],
    ['list']
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://community.cloud.automationanywhere.digital',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    ignoreHTTPSErrors: true,
    permissions: ['local-network-access'],
    headless: false,
  },
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        launchOptions: {
          args: ['--disable-features=BlockInsecurePrivateNetworkRequests']
        }
      },
    }
  ],
});
