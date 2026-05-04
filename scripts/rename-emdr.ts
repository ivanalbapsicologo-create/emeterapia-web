/* eslint-disable no-console */
/**
 * Renombra el servicio EMDR → "Trauma con EMDR" para mejorar el
 * matching SEO con la query "terapia emdr trauma sevilla". Mantiene el
 * slug `emdr` para preservar la URL existente.
 */

import { createClient } from '@sanity/client';
import { config as loadEnv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(__dirname, '..', '.env.local') });

const client = createClient({
  projectId: process.env.PUBLIC_SANITY_PROJECT_ID ?? '',
  dataset: process.env.PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: process.env.PUBLIC_SANITY_API_VERSION ?? '2024-10-01',
  token: process.env.SANITY_WRITE_TOKEN,
  useCdn: false,
});

await client.patch('service-emdr').set({ title: 'Trauma con EMDR' }).commit();
console.log('✓ service-emdr title → "Trauma con EMDR" (slug se mantiene en /servicios/emdr)');
