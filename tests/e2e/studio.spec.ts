import { test, expect } from '@playwright/test';

/**
 * Smoke test: la ruta `/studio` se sirve y carga el HTML del shell.
 * No verificamos que el Studio se conecte a Sanity (depende de
 * PUBLIC_SANITY_PROJECT_ID real). Esa parte se valida manualmente o en
 * un test integrado tras configurar el .env de CI.
 */
test.describe('Studio shell', () => {
  test('responds at /studio and loads the page shell', async ({ page }) => {
    const response = await page.goto('/studio');
    expect(response?.status()).toBeLessThan(400);
    await expect(page).toHaveTitle('EME Studio');

    // El meta robots noindex tiene que estar siempre presente.
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('noindex');
  });
});
