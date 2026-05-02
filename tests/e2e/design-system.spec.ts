import { test, expect } from '@playwright/test';

test.describe('Design system showcase', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/design-system');
  });

  test('renders all primitive sections', async ({ page }) => {
    for (const id of [
      'section-buttons',
      'section-headings',
      'section-cards',
      'section-forms',
      'section-prose',
    ]) {
      await expect(page.getByTestId(id)).toBeVisible();
    }
  });

  test('button variants are visible and meet touch target on coarse pointers', async ({
    page,
    isMobile,
  }) => {
    const primary = page.getByTestId('section-buttons').getByRole('button', { name: 'Primary' });
    await expect(primary).toBeVisible();
    if (isMobile) {
      const box = await primary.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });

  test('form controls render labels and hints', async ({ page }) => {
    const forms = page.getByTestId('section-forms');
    await expect(forms.getByRole('textbox', { name: 'Nombre' })).toBeVisible();
    await expect(forms.getByRole('textbox', { name: 'Email', exact: true })).toBeVisible();
    await expect(forms.getByText('No compartiremos tu email.')).toBeVisible();
    await expect(forms.getByRole('combobox', { name: 'Servicio de interés' })).toBeVisible();
  });

  test('invalid input exposes aria-invalid and an error message', async ({ page }) => {
    const errInput = page.locator('#ds-email-err');
    await expect(errInput).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('alert')).toContainText('Introduce un email válido.');
  });

  test('mobile menu toggles with aria-expanded', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile menu only present below md breakpoint');
    const toggle = page.locator('#mobile-menu-toggle');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-menu')).toBeVisible();
  });

  test('renders without horizontal scroll at the test viewport', async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(overflow).toBe(false);
  });
});
