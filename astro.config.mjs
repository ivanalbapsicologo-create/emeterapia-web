// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const SITE = process.env.PUBLIC_SITE_URL ?? 'https://psicologiaaljarafe.es';

// Hosting target: Raiola (Apache + cPanel). Static-only build, sin adapter.
// El SPA del Sanity Studio embebido en /studio se resuelve con public/.htaccess
// (ver allí). React integration sigue activa por el Studio.
export default defineConfig({
  site: SITE,
  output: 'static',
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !page.includes('/api/') &&
        !page.includes('/_') &&
        !page.includes('/design-system') &&
        !page.includes('/studio'),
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
