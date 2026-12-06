import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: process.env.MANA_URL || 'http://localhost:5173',
    trace: 'off',
    // usa o Chrome instalado no Mac (evita baixar outro navegador)
    channel: process.env.PW_CHANNEL || 'chrome',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
  },
  projects: [
    { name: 'celular', use: { ...devices['iPhone 13'], browserName: 'chromium', channel: process.env.PW_CHANNEL || 'chrome' } },
    { name: 'computador', use: { viewport: { width: 1360, height: 900 } } },
  ],
  webServer: process.env.MANA_URL ? undefined : { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: true, timeout: 60_000 },
});
