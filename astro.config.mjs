// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const SITE = process.env.PUBLIC_SITE_URL ?? 'https://psicologiaaljarafe.es';
const INDEXABLE = process.env.PUBLIC_INDEXABLE === 'true';

// Hosting target: Raiola (Apache + cPanel). Static-only build, sin adapter.
// El SPA del Sanity Studio embebido en /studio se resuelve con public/.htaccess
// (ver allí). React integration sigue activa por el Studio.
//
// Sitemap: Astro descubre todas las rutas estáticas (incluidas las generadas
// vía `getStaticPaths` desde Sanity). Si `PUBLIC_INDEXABLE=false` cerramos el
// sitemap globalmente para coordinarlo con el `noindex` y el `Disallow: /` del
// robots.txt mientras conviva con la web vieja.
export default defineConfig({
  site: SITE,
  output: 'static',
  integrations: [
    react(),
    sitemap({
      filter: (page) => {
        if (!INDEXABLE) return false;
        return (
          !page.includes('/api/') &&
          !page.includes('/_') &&
          !page.includes('/design-system') &&
          !page.includes('/studio')
        );
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  image: {
    domains: ['cdn.sanity.io'],
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'viewport',
  },
  experimental: {
    clientPrerender: true,
  },
});
