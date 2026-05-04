import { test, expect } from '@playwright/test';

/**
 * E2E tests para el wizard /encajamos.
 * Como es una isla React con interactividad, esperamos a que se hidrate
 * antes de hacer clicks (usamos `aria-pressed` para detectar estado).
 */

test.describe('Matching wizard', () => {
  test('reach the result page through the 7 steps', async ({ page }) => {
    await page.goto('/encajamos');
    // Dev server may take several seconds to compile the React island chunk
    // on first load — give the hydration flag a generous timeout.
    await expect(page.locator('[data-eme-wizard-hydrated="true"]')).toBeVisible({
      timeout: 20_000,
    });

    // Step 1: areas
    await expect(page.getByRole('heading', { name: '¿Qué te gustaría trabajar?' })).toBeVisible();
    await page.getByRole('button', { name: /Ansiedad/ }).click();
    await expect(page.getByRole('button', { name: /Ansiedad/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByRole('button', { name: /Siguiente/ }).click();

    // Step 2: who
    await expect(page.getByRole('heading', { name: '¿Quién va a venir?' })).toBeVisible();
    await page.getByRole('button', { name: /^Yo$/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();

    // Step 3: prior
    await expect(page.getByRole('heading', { name: '¿Has hecho terapia antes?' })).toBeVisible();
    await page.getByRole('button', { name: /No, sería la primera vez/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();

    // Step 4: format
    await expect(page.getByRole('heading', { name: '¿Presencial u online?' })).toBeVisible();
    await page.getByRole('button', { name: /Online/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();

    // Step 5: context (multi-select chips, nuevo)
    // Elegimos "Salud" para evitar la regla laboral (que dependería de que
    // el catálogo de Sanity tenga un terapeuta con jobTitle "laboral|coach").
    await expect(page.getByRole('heading', { name: '¿Dónde está pasando esto?' })).toBeVisible();
    await page.getByRole('button', { name: /^Salud$/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();

    // Step 6: urgency (single-select, nuevo)
    await expect(page.getByRole('heading', { name: '¿Cuándo te gustaría empezar?' })).toBeVisible();
    await page.getByRole('button', { name: /Estoy explorando/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();

    // Step 7: preferences (opcional)
    await expect(
      page.getByRole('heading', { name: '¿Hay algo más que te importe?' }),
    ).toBeVisible();
    await page.getByRole('button', { name: /Ver resultado/ }).click();

    // Resultado: contiene CTA a Cal.com
    await expect(page.getByRole('heading', { name: /suele/ })).toBeVisible();
    const cta = page.getByRole('link', { name: /Reservar primera sesión/ });
    await expect(cta).toBeVisible();
    const href = await cta.getAttribute('href');
    expect(href).toContain('cal.com/');
  });

  test('crisis keyword in notes triggers emergency resources screen', async ({ page }) => {
    await page.goto('/encajamos');
    // Dev server may take several seconds to compile the React island chunk
    // on first load — give the hydration flag a generous timeout.
    await expect(page.locator('[data-eme-wizard-hydrated="true"]')).toBeVisible({
      timeout: 20_000,
    });

    // Avanza rápido hasta el paso de notes (7 pasos hasta llegar a preferences).
    await page.getByRole('button', { name: /Crecimiento personal/ }).click();
    await expect(page.getByRole('button', { name: /Crecimiento personal/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.getByRole('button', { name: /Siguiente/ }).click();
    await page.getByRole('button', { name: /^Yo$/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();
    await page.getByRole('button', { name: /^Sí$/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();
    await page.getByRole('button', { name: /^Online/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();
    // Step 5: context
    await page.getByRole('button', { name: /^Otro$/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();
    // Step 6: urgency
    await page.getByRole('button', { name: /Estoy explorando/ }).click();
    await page.getByRole('button', { name: /Siguiente/ }).click();

    // Escribe palabra clave de crisis.
    await page.getByLabel(/Algo más que quieras contarnos/).fill('a veces pienso en matarme');

    // Aparece la card de emergencia.
    await expect(page.getByText(/Recursos urgentes/)).toBeVisible();
    await expect(page.getByRole('link', { name: /Llamar/ }).first()).toHaveAttribute(
      'href',
      'tel:024',
    );
  });

  test('hero shows the marker highlight on "empezar"', async ({ page }) => {
    await page.goto('/encajamos');
    await expect(page.locator('.hl-marker')).toContainText('empezar');
  });

  test('"¿Encajamos?" link is in the primary nav', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /¿Encajamos\?/ }).first()).toBeVisible();
  });
});
