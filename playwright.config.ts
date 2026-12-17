import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:4321'
export default defineConfig({
  testDir: 'tests/e2e',
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'npm run preview -- --ignore-lock --host 127.0.0.1 --port 4321',
    url: baseURL,
  },
})
