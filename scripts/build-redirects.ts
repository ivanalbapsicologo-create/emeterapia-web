/* eslint-disable no-console */
/**
 * Crea/actualiza los documentos `redirect` de Sanity con la lista de
 * URLs viejas → nuevas. Esa lista se exporta a `.htaccess` en el momento
 * del cutover para preservar SEO al lanzar.
 *
 * Uso:
 *   pnpm tsx scripts/build-redirects.ts
 */

import { createClient } from '@sanity/client';
import { config as loadEnv } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(__dirname, '..', '.env.local') });

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET ?? 'production';
const apiVersion = process.env.PUBLIC_SANITY_API_VERSION ?? '2024-10-01';
const token = process.env.SANITY_WRITE_TOKEN;

if (!projectId || !token) {
  console.error('✖ Falta PUBLIC_SANITY_PROJECT_ID o SANITY_WRITE_TOKEN');
  process.exit(1);
}

const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false });

interface Redirect {
  from: string;
  to: string;
  status: 301 | 302;
  note?: string;
}

const REDIRECTS: Redirect[] = [
  // ===== Páginas equivalentes ===============================================
  { from: '/equipo_eme/', to: '/equipo', status: 301, note: 'WP equipo → pilot equipo' },
  { from: '/servicios/', to: '/servicios', status: 301, note: 'trailing slash → clean' },
  {
    from: '/servicios-para-psicologos/',
    to: '/servicios/supervision-mentorizacion',
    status: 301,
  },
  { from: '/peritaje/', to: '/servicios/peritaje-psicologico', status: 301 },
  { from: '/programas-para-colectivos/', to: '/servicios/programas-colectivos', status: 301 },
  { from: '/servicios-psicologia-bormujos/', to: '/servicios', status: 301 },
  { from: '/servicios-2/', to: '/servicios', status: 301 },
  { from: '/agenda-tu-cita/', to: '/agenda-tu-cita', status: 301, note: 'trailing slash' },
  { from: '/politica-privacidad/', to: '/privacidad', status: 301 },

  // Funnel pages WP que ya no aplican
  { from: '/tarjeta/', to: '/agenda-tu-cita', status: 301 },
  { from: '/gracias/', to: '/agenda-tu-cita', status: 301 },
  { from: '/recursos-de-psicologia/', to: '/blog', status: 301 },

  // Quizzes WP → matching unificado por ahora; futuras fases tendrán quizes propios
  { from: '/cuestionario-parejas/', to: '/encajamos', status: 301, note: 'pendiente quiz pareja' },
  { from: '/test-pas/', to: '/encajamos', status: 301, note: 'pendiente Test PAS propio' },

  // ===== Posts del blog =====================================================
  {
    from: '/aprendiendo-a-ser-psicologa-mi-experiencia-en-eme-psicologia/',
    to: '/blog/aprendiendo-a-ser-psicologa-mi-experiencia-en-eme-psicologia',
    status: 301,
  },
  {
    from: '/adiccion-a-las-pantallas-en-la-adolescencia/',
    to: '/blog/adiccion-a-las-pantallas-en-la-adolescencia',
    status: 301,
  },
  {
    from: '/herramientas-para-calmar-la-ansiedad/',
    to: '/blog',
    status: 301,
    note: 'no migrado (era embed Gamma sin texto propio)',
  },
  {
    from: '/nuevo-servicio-psicologia-infantojuvenil-y-necesidades-educativas-especiales-nee/',
    to: '/servicios/terapia-infantojuvenil',
    status: 301,
  },
  {
    from: '/que-debes-tener-en-cuenta-del-profesional-antes-y-durante-la-terapia/',
    to: '/blog',
    status: 301,
    note: 'sin tráfico, no migrado',
  },

  // ===== URLs zombi de WordPress (?page_id, ?p, ?cat, ?author) ===============
  // Las que tienen tráfico en Search Console. Se mapean al equivalente más
  // probable. En el cutover, .htaccess incluirá reglas con QUERY_STRING para
  // capturarlas (estas entradas son la fuente de verdad para esa generación).
  {
    from: '/?page_id=39',
    to: '/servicios/peritaje-psicologico',
    status: 301,
    note: '1098 imp en SC',
  },
  { from: '/?page_id=21', to: '/', status: 301, note: '123 imp en SC, era home antigua' },
  { from: '/?page_id=186', to: '/', status: 301, note: '291 imp en SC' },
  { from: '/?page_id=223', to: '/equipo', status: 301, note: '100 imp en SC' },
  { from: '/?page_id=228', to: '/equipo', status: 301, note: '17 imp en SC' },
  { from: '/?page_id=282', to: '/servicios', status: 301, note: '24 imp en SC' },
  { from: '/?page_id=3', to: '/', status: 301, note: '56 imp en SC' },
  { from: '/?page_id=28', to: '/', status: 301, note: '5 imp en SC' },
  { from: '/?p=631', to: '/blog', status: 301, note: '99 imp en SC' },
  { from: '/?p=640', to: '/blog', status: 301, note: '3 imp en SC' },
  { from: '/?cat=1', to: '/blog', status: 301 },
  { from: '/?cat=4', to: '/blog', status: 301 },
  { from: '/?author=1', to: '/blog', status: 301, note: 'admin author archive' },

  // ===== Categorías WP =======================================================
  { from: '/category/eme-vida-del-centro/', to: '/blog', status: 301 },
  { from: '/category/blog/', to: '/blog', status: 301 },
  { from: '/category/uncategorized/', to: '/blog', status: 301 },
  { from: '/category/crecimiento-personal/', to: '/blog', status: 301 },
];

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[?=&/]/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/--+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

async function run() {
  console.log(`→ subiendo ${REDIRECTS.length} redirects a Sanity`);

  // Limpiar redirects previos creados por este script (los identifico por _id prefix)
  const previous = await client.fetch<{ _id: string }[]>(
    `*[_type == "redirect" && string::startsWith(_id, "redirect-")]{ _id }`,
  );
  if (previous.length > 0) {
    const tx = client.transaction();
    for (const p of previous) tx.delete(p._id);
    await tx.commit();
    console.log(`  → limpiados ${previous.length} redirects anteriores`);
  }

  const tx = client.transaction();
  for (const r of REDIRECTS) {
    const _id = `redirect-${slugify(r.from)}`;
    tx.createOrReplace({
      _id,
      _type: 'redirect',
      from: r.from,
      to: r.to,
      status: r.status,
      ...(r.note ? { note: r.note } : {}),
    });
  }
  await tx.commit();
  console.log(`✓ ${REDIRECTS.length} redirects subidos a Sanity`);
  console.log(`  Visualiza/edita en /studio → Redirect`);
  console.log(`  En el cutover: pnpm export:redirects-htaccess (TODO)`);
}

run().catch((err: unknown) => {
  console.error('✖', err);
  process.exit(1);
});
