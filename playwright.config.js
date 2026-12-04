import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { defineConfig, chromium } from '@playwright/test'

function findInstalledChromium() {
  const expectedPath = chromium.executablePath()
  if (existsSync(expectedPath)) return undefined

  const browserRoot = join(process.env.LOCALAPPDATA || '', 'ms-playwright')
  if (!existsSync(browserRoot)) return undefined

  const installed = readdirSync(browserRoot)
    .filter((name) => /^chromium-\d+$/.test(name))
    .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))

  for (const name of installed) {
    for (const folder of ['chrome-win64', 'chrome-win']) {
      const executablePath = join(browserRoot, name, folder, 'chrome.exe')
      if (existsSync(executablePath)) return executablePath
    }
  }

  return undefined
}

const installedChromium = findInstalledChromium()
if (installedChromium && installedChromium !== chromium.executablePath()) {
  process.stderr.write('Aviso: usando Chromium em cache de outra revisão. Rode `npx playwright install chromium` para alinhar navegador e Playwright.\n')
}

export default defineConfig({
  testDir: './playwright',
  testMatch: '**/*.spec.js',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  timeout: 40 * 60 * 1000,
  expect: { timeout: 5000 },
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5177',
    browserName: 'chromium',
    headless: true,
    launchOptions: installedChromium ? { executablePath: installedChromium } : {},
    actionTimeout: 15000,
  },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${process.env.PLAYWRIGHT_PORT || '5177'} --strictPort`,
    url: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5177',
    reuseExistingServer: false,
    timeout: 60000,
  },
})
