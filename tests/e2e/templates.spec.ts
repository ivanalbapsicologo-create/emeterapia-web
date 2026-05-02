import { test, expect } from '@playwright/test';

/**
 * Smoke tests para las nuevas plantillas conectadas a Sanity.
 *
 * Aceptan estado vacío con elegancia: si Sanity está sin seed, los listados
 * deben renderizar igualmente (con su mensaje de "vuelve pronto") y las
 * páginas estáticas (índices, agenda) deben cargar sin errores.
 *
 * Cuando se ejecute `pnpm seed:sanity`, los slugs servicios/equipo/blog
 * estarán disponibles y se podrán añadir tests de detalle.
 */

test.describe('Servicios', () => {
  test('listing page loads with single h1', async ({ page }) => {
    await page.goto('/servicios');
    await expect(page).toHaveTitle(/Servicios/);
    expect(await page.locator('h1').count()).toBe(1);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('hero highlight word is rendered with marker style', async ({ page }) => {
    await page.goto('/servicios');
    const marker = page.locator('.hl-marker').first();
    await expect(marker).toBeVisible();
  });
});

test.describe('Equipo', () => {
  test('listing page loads with single h1', async ({ page }) => {
    await page.goto('/equipo');
    await expect(page).toHaveTitle(/Equipo/);
    expect(await page.locator('h1').count()).toBe(1);
  });
});

test.describe('Blog', () => {
  test('listing page loads with single h1', async ({ page }) => {
    await page.goto('/blog');
    await expect(page).toHaveTitle(/Blog/);
    expect(await page.locator('h1').count()).toBe(1);
  });
});

test.describe('Local landings', () => {
  for (const slug of [
    'psicologo-bormujos',
    'psicologo-aljarafe',
    'terapia-online-sevilla',
    'peritaje-psicologico-sevilla',
  ]) {
    test(`/${slug} renders gracefully (with or without Sanity content)`, async ({ page }) => {
      await page.goto(`/${slug}`);
      // El layout siempre debe cargar; sea con sections de Sanity o con el
      // fallback "en construcción".
      expect(await page.locator('h1').count()).toBe(1);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }
});

test.describe('Agenda tu cita', () => {
  test('renders Cal.com mount point and alternative contacts', async ({ page }) => {
    await page.goto('/agenda-tu-cita');
    await expect(page).toHaveTitle(/Pedir cita/);
    await expect(page.locator('#cal-inline')).toHaveAttribute(
      'data-cal-username',
      'ivan-alba-sanchez-d5j2uo',
    );
    await expect(page.getByText(/Si lo tuyo no es agenda online/i)).toBeVisible();
  });

  test('lists the three booking steps', async ({ page }) => {
    await page.goto('/agenda-tu-cita');
    for (const label of ['Elige fecha y hora', 'Cuéntanos lo justo', 'Recibe la confirmación']) {
      await expect(page.getByText(label)).toBeVisible();
    }
  });
});

test.describe('OG metadata', () => {
  test('home OG image points to /og/default.png', async ({ page }) => {
    await page.goto('/');
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toContain('/og/default.png');
  });

  test('blog OG image points to /og/blog.png', async ({ page }) => {
    await page.goto('/blog');
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toContain('/og/blog.png');
  });

  test('local landing OG image points to /og/local.png', async ({ page }) => {
    await page.goto('/psicologo-bormujos');
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toContain('/og/local.png');
  });
});

test.describe('Robots and indexability', () => {
  test('robots.txt is closed while PUBLIC_INDEXABLE is false', async ({ request }) => {
    const res = await request.get('/robots.txt');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toMatch(/Disallow: \//);
  });

  test('home declares noindex while PUBLIC_INDEXABLE is false', async ({ page }) => {
    await page.goto('/');
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('noindex');
  });
});
