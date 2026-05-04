/* eslint-disable no-console */
/**
 * Pone un hotspot razonable a la foto de Macarena (centro horizontal,
 * tercio superior — donde suele estar la cara en retratos panorámicos).
 *
 * Iván puede afinarlo después en /studio arrastrando el punto exacto.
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

await client
  .patch('therapist-macarena-espigares')
  .set({
    'photo.hotspot': {
      _type: 'sanity.imageHotspot',
      x: 0.5, // centro horizontal
      y: 0.3, // tercio superior — cabeza esperada
      width: 0.45,
      height: 0.6,
    },
    'photo.crop': {
      _type: 'sanity.imageCrop',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
  })
  .commit();

console.log('✓ hotspot aplicado a Macarena (x=0.5, y=0.3). Afinable en /studio.');
