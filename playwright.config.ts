import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: ['**/*.spec.ts'],
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  ...(process.env.CI ? { workers: 2 } : {}),
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:4321',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  // Tests corren contra `astro preview` del build estático. Razones:
  //  1. Más rápido: no recompila en cada test.
  //  2. Más representativo: lo que sirve preview es lo que verá el usuario en
  //     Raiola (output: 'static').
  //  3. Evita un bug de hidratación de React 19 con vite HMR ("jsxDEV is not
  //     a function") que aparece en dev pero no en prod.
  webServer: {
    command: 'pnpm build && pnpm preview --port 4321',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
  // Tres viewports en Chromium. Mantenemos `isMobile: true` solo en 375 para
  // disparar el `@media (pointer: coarse)` y reglas táctiles. Tablet y desktop
  // se simulan con Desktop Chrome reescalado — nos importa el layout, no las
  // particularidades de Safari/iPadOS (eso entrará en QA manual antes del lanzamiento).
  projects: [
    {
      name: 'mobile-375',
      use: { ...devices['Pixel 5'], viewport: { width: 375, height: 800 } },
    },
    {
      name: 'tablet-768',
      use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } },
    },
    {
      name: 'desktop-1280',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
});
