import { test, expect } from '@playwright/test';

test.describe('Home', () => {
  test('renders hero, primary CTA and service grid', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/EME Psicología/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const pedirCita = page.getByRole('link', { name: 'Pedir cita' }).first();
    await expect(pedirCita).toBeVisible();
    await expect(pedirCita).toHaveAttribute('href', '/agenda-tu-cita');

    await expect(page.getByRole('link', { name: /¿Encajamos\?/ }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Áreas de trabajo' })).toBeVisible();
  });

  test('exposes a single h1', async ({ page }) => {
    await page.goto('/');
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBe(1);
  });

  test('declares LocalBusiness JSON-LD', async ({ page }) => {
    await page.goto('/');
    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(jsonLd).toBeTruthy();
    const parsed = JSON.parse(jsonLd ?? '{}') as { '@type'?: unknown };
    expect(parsed['@type']).toEqual(expect.arrayContaining(['MedicalBusiness', 'Psychologist']));
  });

  test('skip link is reachable via keyboard', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skipLink = page.locator('a.skip-link');
    await expect(skipLink).toBeFocused();
  });
});
