import { defineConfig, devices } from '@playwright/test'

const staticDemo = process.env.VITE_STATIC_DEMO === 'true'
const port = staticDemo ? 5174 : 5173

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    permissions: ['clipboard-read', 'clipboard-write'],
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: staticDemo
      ? `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`
      : 'npm run dev -- --host 0.0.0.0 --port 5173',
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !staticDemo,
    timeout: 30_000,
  },
})
