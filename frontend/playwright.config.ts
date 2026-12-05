import { defineConfig, devices } from '@playwright/test';

const realEnabled = process.env.E2E_REAL_BACKEND === '1';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['html', { open: 'never' }] as const, ['list'] as const],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'mock-mobile-390',
      testMatch: /mock-smoke\.spec\.ts/,
      use: {
        ...devices['Pixel 7'],
        baseURL: 'http://127.0.0.1:4174',
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: 'mock-desktop-chrome',
      testMatch: /mock-smoke\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://127.0.0.1:4174',
      },
    },
    ...(realEnabled
      ? [
          {
            name: 'real-mobile-390',
            testMatch: /auth-backend\.spec\.ts/,
            use: {
              ...devices['Pixel 7'],
              baseURL: 'http://127.0.0.1:4173',
              viewport: { width: 390, height: 844 },
            },
          },
          {
            name: 'real-desktop-chrome',
            testMatch: /auth-backend\.spec\.ts/,
            use: {
              ...devices['Desktop Chrome'],
              baseURL: 'http://127.0.0.1:4173',
            },
          },
        ]
      : []),
  ],
  webServer: [
    {
      command:
        'node scripts/check-port.mjs 4174 && npm run build:e2e -- --outDir dist-e2e-mock && npx vite preview --mode e2e --host 127.0.0.1 --port 4174 --strictPort --outDir dist-e2e-mock',
      url: 'http://127.0.0.1:4174',
      reuseExistingServer: false,
      env: { VITE_ENABLE_MOCKS: 'true' },
    },
    ...(realEnabled
      ? [
          {
            command:
              'node scripts/check-port.mjs 4173 && npm run build:e2e -- --outDir dist-e2e-real && npx vite preview --mode e2e --host 127.0.0.1 --port 4173 --strictPort --outDir dist-e2e-real',
            url: 'http://127.0.0.1:4173',
            reuseExistingServer: false,
            env: { VITE_ENABLE_MOCKS: 'false' },
          },
        ]
      : []),
  ],
});
