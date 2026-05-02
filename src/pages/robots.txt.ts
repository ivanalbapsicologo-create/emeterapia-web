import type { APIRoute } from 'astro';
import { SITE, SITE_INDEXABLE } from '@lib/site';

/**
 * robots.txt dinámico — el contenido depende de `PUBLIC_INDEXABLE`.
 *
 * - `false` (por defecto): convivencia con emeterapia.es. Bloqueamos toda
 *   indexación para evitar contenido duplicado mientras la web vieja siga viva.
 * - `true`: el sitio está listo para Google. Permitimos crawl global y
 *   bloqueamos solo paths de servicio.
 *
 * Astro renderiza esto en build (`output: 'static'`) y queda como
 * `dist/robots.txt` plano.
 */

export const prerender = true;

export const GET: APIRoute = () => {
  const sitemap = `Sitemap: ${SITE.url}/sitemap-index.xml`;

  const body = SITE_INDEXABLE
    ? [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /_',
        'Disallow: /design-system',
        'Disallow: /studio',
        '',
        sitemap,
        '',
      ].join('\n')
    : ['User-agent: *', 'Disallow: /', '', `# ${sitemap}`, ''].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
