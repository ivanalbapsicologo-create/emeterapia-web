// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

// React integration activa: necesaria para el Sanity Studio embebido en
// `/studio` (Phase 3). Las pages que no usan `client:*` no incluyen React
// en su bundle gracias al tree-shaking de Astro por ruta.

const SITE = process.env.PUBLIC_SITE_URL ?? 'https://emeterapia.es';

/*
 * Adapter Vercel solo se aplica cuando hace falta (CI, deploy, vercel dev).
 * En local sobre Windows el hook `astro:copy-vercel-output` falla por un bug
 * de Node `fs.cpSync` con paths que contienen acentos + dobles espacios
 * (caso del entorno de Iván). `pnpm build` local funciona sin él; CI lo
 * activa con `WITH_VERCEL_ADAPTER=true` (ver `.github/workflows/ci.yml`).
 */
const useVercelAdapter = process.env.WITH_VERCEL_ADAPTER === 'true' || process.env.VERCEL === '1';

export default defineConfig({
  site: SITE,
  output: 'static',
  ...(useVercelAdapter && {
    adapter: vercel({
      webAnalytics: { enabled: true },
      imageService: true,
    }),
  }),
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
