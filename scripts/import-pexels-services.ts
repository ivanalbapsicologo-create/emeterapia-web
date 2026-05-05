/* eslint-disable no-console */
/**
 * Descarga 8 fotos de Pexels (curadas a mano para cada servicio), las
 * convierte a WebP y las sube a Sanity como `heroImage` del documento
 * `service` correspondiente.
 *
 * Pexels permite uso comercial sin atribución obligatoria. URL pattern:
 *   https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?...
 *
 * Uso:
 *   pnpm tsx scripts/import-pexels-services.ts
 *
 * Idempotente: si una foto ya está subida (mismo nombre), reutiliza el
 * asset existente y solo patchea el doc.
 */

import { createClient } from '@sanity/client';
import { config as loadEnv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(__dirname, '..', '.env.local') });

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET ?? 'production';
const apiVersion = process.env.PUBLIC_SANITY_API_VERSION ?? '2024-10-01';
const token = process.env.SANITY_WRITE_TOKEN;

if (!projectId || !token) {
  console.error('✖ Falta PUBLIC_SANITY_PROJECT_ID o SANITY_WRITE_TOKEN en .env.local');
  process.exit(1);
}

const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false });

interface ServicePhoto {
  /** Slug del documento Sanity. El doc id sigue el patrón `service-<slug>`. */
  serviceSlug: string;
  /** ID numérico de la foto en Pexels. */
  pexelsId: number;
  /** Alt en español, descriptivo, sin sobreexplicar. */
  alt: string;
  /** Descripción corta para el log. */
  caption: string;
}

const photos: ServicePhoto[] = [
  {
    serviceSlug: 'terapia-individual',
    pexelsId: 18864291,
    alt: 'Silueta de una mujer junto a una ventana con luz suave del atardecer',
    caption: 'Silueta junto a ventana — atmósfera contemplativa',
  },
  {
    serviceSlug: 'terapia-pareja',
    pexelsId: 7233078,
    alt: 'Dos manos entrelazadas en primer plano sobre la arena de la playa',
    caption: 'Manos entrelazadas en la playa',
  },
  {
    serviceSlug: 'terapia-familiar',
    pexelsId: 33321461,
    alt: 'Manos de varias generaciones de una familia juntas en el centro',
    caption: 'Manos de familia uniéndose',
  },
  {
    serviceSlug: 'terapia-infantojuvenil',
    pexelsId: 5094001,
    alt: 'Manos de un niño pequeño dibujando con ceras de colores sobre papel',
    caption: 'Niño dibujando con ceras (manos, sin rostro)',
  },
  {
    serviceSlug: 'emdr',
    pexelsId: 9302825,
    alt: 'Ondas concéntricas en la superficie del agua, con tonos azules y luz suave',
    caption: 'Ondas concéntricas — metáfora de la estimulación bilateral',
  },
  {
    serviceSlug: 'peritaje-psicologico',
    pexelsId: 5520283,
    alt: 'Escritorio minimalista con un documento, una planta y un portátil',
    caption: 'Escritorio profesional — documento y planta',
  },
  {
    serviceSlug: 'programas-colectivos',
    pexelsId: 3184397,
    alt: 'Vista cenital de manos diversas formando un círculo sobre una mesa de madera',
    caption: 'Manos en círculo (vista cenital)',
  },
  {
    serviceSlug: 'supervision-mentorizacion',
    pexelsId: 9065292,
    alt: 'Mentora y aprendiz en conversación cordial sentadas en un sofá',
    caption: 'Mentora y aprendiz conversando',
  },
];

const PEXELS_URL = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;

async function downloadAndProcess(p: ServicePhoto): Promise<{ buf: Buffer; filename: string }> {
  const url = PEXELS_URL(p.pexelsId);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Pexels ${p.pexelsId} → HTTP ${res.status}`);
  const original = Buffer.from(await res.arrayBuffer());
  const webp = await sharp(original)
    .resize({ width: 1600, height: 1000, fit: 'cover', position: 'attention' })
    .webp({ quality: 82, effort: 6 })
    .toBuffer();
  const filename = `service-${p.serviceSlug}-pexels-${p.pexelsId}.webp`;
  console.log(
    `  ${p.serviceSlug}: ${(original.byteLength / 1024).toFixed(0)} kB jpeg → ${(webp.byteLength / 1024).toFixed(0)} kB webp`,
  );
  return { buf: webp, filename };
}

async function uploadAndPatch(p: ServicePhoto) {
  console.log(`→ ${p.serviceSlug} (${p.caption})`);
  const { buf, filename } = await downloadAndProcess(p);
  const asset = await client.assets.upload('image', buf, {
    filename,
    title: p.alt,
  });
  console.log(`  asset _id=${asset._id}`);

  const docId = `service-${p.serviceSlug}`;
  await client
    .patch(docId)
    .set({
      heroImage: {
        _type: 'image',
        asset: { _type: 'reference', _ref: asset._id },
        alt: p.alt,
      },
    })
    .commit();
  console.log(`  ✓ ${docId} actualizado con heroImage`);
}

async function run() {
  console.log(`→ Sanity Pexels services upload (project=${projectId})`);
  for (const p of photos) {
    try {
      await uploadAndPatch(p);
    } catch (err) {
      console.error(`✖ Falló ${p.serviceSlug}: ${(err as Error).message}`);
    }
  }
  console.log('\n✓ Listo. Reinicia el preview o haz `pnpm build && pnpm preview` para verlas.');
}

run().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
