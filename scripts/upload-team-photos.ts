/* eslint-disable no-console */
/**
 * Sube las fotos del equipo a Sanity y patcha los documentos `therapist`
 * con la referencia. Usa las imágenes ya descargadas en `data/wp-images/`
 * por `scripts/import-wp-images.ts`.
 *
 * Uso:
 *   pnpm tsx scripts/upload-team-photos.ts
 *
 * Idempotente: detecta si el asset ya está subido (mismo SHA) y solo patchea.
 * La foto de Macarena estaba como background-image (no como <img>), por
 * eso scripts/import-wp-images.ts no la pilló. La encontramos con el
 * scan en browser real (scripts/find-macarena-photo.ts).
 */

import { createClient } from '@sanity/client';
import { config as loadEnv } from 'dotenv';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const wpDir = path.resolve(__dirname, '..', 'data', 'wp-images');

interface Mapping {
  therapistId: string;
  fileName: string;
  alt: string;
}

const mappings: Mapping[] = [
  {
    therapistId: 'therapist-macarena-espigares',
    fileName: 'macarena-whatsapp.webp',
    alt: 'Macarena Espigares, psicóloga sanitaria y directora de EME Psicología',
  },
  {
    therapistId: 'therapist-loli',
    fileName: 'Loli-rejn96aul67z22ruildk6yl81njo53gbqpop73hgmo--loli.jpg',
    alt: 'Loli, psicóloga del equipo de EME Psicología',
  },
  {
    therapistId: 'therapist-ivan-alba',
    fileName: 'Ivan-CV-768x794.png',
    alt: 'Iván Alba, psicólogo sanitario en EME Psicología',
  },
  {
    therapistId: 'therapist-virginia',
    fileName: 'virginia-fernandez-768x837.jpeg',
    alt: 'Virginia Fernández, psicóloga sanitaria en EME Psicología',
  },
];

async function uploadAndAttach(m: Mapping) {
  const fullPath = path.join(wpDir, m.fileName);
  const buf = await readFile(fullPath);
  console.log(`→ subiendo ${m.fileName} (${(buf.byteLength / 1024).toFixed(0)} kB)`);
  const asset = await client.assets.upload('image', buf, {
    filename: m.fileName,
    title: m.alt,
  });
  console.log(`  asset _id=${asset._id}`);

  await client
    .patch(m.therapistId)
    .set({
      photo: {
        _type: 'image',
        asset: { _type: 'reference', _ref: asset._id },
        alt: m.alt,
      },
    })
    .commit();
  console.log(`  ✓ ${m.therapistId} actualizado con foto`);
}

async function run() {
  console.log(`→ Sanity team-photos upload (project=${projectId})`);
  for (const m of mappings) {
    try {
      await uploadAndAttach(m);
    } catch (err) {
      console.error(`✖ falló ${m.therapistId}: ${(err as Error).message}`);
    }
  }
  console.log(
    '\n✓ Listo. Verifica en /equipo y /equipo/<slug> que cada foto encaja con el terapeuta.',
  );
}

run().catch((err: unknown) => {
  console.error('✖ Error:');
  console.error(err);
  process.exit(1);
});
