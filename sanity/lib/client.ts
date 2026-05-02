import { createClient, type SanityClient } from '@sanity/client';

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env.PUBLIC_SANITY_DATASET ?? 'production';
const apiVersion = import.meta.env.PUBLIC_SANITY_API_VERSION ?? '2024-10-01';
const token = import.meta.env.SANITY_READ_TOKEN;

if (!projectId) {
  throw new Error(
    'Falta PUBLIC_SANITY_PROJECT_ID. Configura `.env` antes de hacer fetch a Sanity.',
  );
}

/**
 * Cliente Sanity de solo lectura. Usado en SSG/SSR.
 * - `useCdn: true` activa el CDN globalmente (rápido, cacheado).
 * - El `token` solo se incluye si hace falta para datasets privados.
 */
export const sanityClient: SanityClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: import.meta.env.MODE === 'production',
  perspective: 'published',
  ...(token && { token }),
});
