// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

// React integration se añadirá en Fase 6 (módulos AI). Hasta entonces no
// hidratamos islas, así que mantenerlo registrado mete ~190 KB de runtime
// React en `dist/` aunque ningún HTML lo cargue. `@astrojs/react`, `react` y
// `react-dom` siguen en `package.json` para reactivar el día que toque.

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
    sitemap({
      filter: (page) =>
        !page.includes('/api/') && !page.includes('/_') && !page.includes('/design-system'),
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
