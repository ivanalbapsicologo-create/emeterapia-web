/**
 * Wrapper de fetch a Sanity. Un único punto donde:
 *   - cargamos el cliente de `sanity/lib/client.ts`
 *   - importamos las queries de `./queries`
 *   - reutilizamos los tipos autogenerados en `./sanity.types`
 *
 * No definir tipos a mano aquí. Si una query nueva no aparece en
 * `sanity.types.ts`, ejecuta `pnpm sanity:typegen` y vuelve a importar
 * `<NOMBRE>QUERYResult`.
 */

import { sanityClient } from '../../sanity/lib/client';

import {
  ALL_POST_SLUGS_QUERY,
  ALL_SERVICE_SLUGS_QUERY,
  ALL_THERAPIST_SLUGS_QUERY,
  LANDING_BY_LOCALITY_QUERY,
  LANDING_BY_SLUG_QUERY,
  POST_BY_SLUG_QUERY,
  POSTS_INDEX_QUERY,
  REDIRECTS_QUERY,
  SERVICE_BY_SLUG_QUERY,
  SERVICES_INDEX_QUERY,
  SETTINGS_QUERY,
  SITEMAP_URLS_QUERY,
  THERAPIST_BY_SLUG_QUERY,
  THERAPISTS_INDEX_QUERY,
} from './queries';

import type {
  ALL_POST_SLUGS_QUERYResult,
  ALL_SERVICE_SLUGS_QUERYResult,
  ALL_THERAPIST_SLUGS_QUERYResult,
  LANDING_BY_LOCALITY_QUERYResult,
  LANDING_BY_SLUG_QUERYResult,
  POST_BY_SLUG_QUERYResult,
  POSTS_INDEX_QUERYResult,
  REDIRECTS_QUERYResult,
  SERVICE_BY_SLUG_QUERYResult,
  SERVICES_INDEX_QUERYResult,
  SETTINGS_QUERYResult,
  SITEMAP_URLS_QUERYResult,
  THERAPIST_BY_SLUG_QUERYResult,
  THERAPISTS_INDEX_QUERYResult,
} from './sanity.types';

// Fichas que no deben salir en la web: `loli` sigue en el equipo y
// `demo-terapeuta` es de prueba. Se conservan en Sanity: para volver a mostrar
// una, basta con quitar su slug de aquí.
const HIDDEN_THERAPIST_SLUGS: readonly string[] = ['loli', 'demo-terapeuta'];

function isVisibleTherapist(slug: string | null): boolean {
  return slug === null || !HIDDEN_THERAPIST_SLUGS.includes(slug);
}

// Listados ------------------------------------------------------------------

export function getServices(): Promise<SERVICES_INDEX_QUERYResult> {
  return sanityClient.fetch(SERVICES_INDEX_QUERY);
}

export async function getTherapists(): Promise<THERAPISTS_INDEX_QUERYResult> {
  const therapists: THERAPISTS_INDEX_QUERYResult = await sanityClient.fetch(THERAPISTS_INDEX_QUERY);
  return therapists.filter((t) => isVisibleTherapist(t.slug));
}

export function getPosts(): Promise<POSTS_INDEX_QUERYResult> {
  return sanityClient.fetch(POSTS_INDEX_QUERY);
}

// Detalles por slug ---------------------------------------------------------

export function getServiceBySlug(slug: string): Promise<SERVICE_BY_SLUG_QUERYResult> {
  return sanityClient.fetch(SERVICE_BY_SLUG_QUERY, { slug });
}

export function getTherapistBySlug(slug: string): Promise<THERAPIST_BY_SLUG_QUERYResult> {
  return sanityClient.fetch(THERAPIST_BY_SLUG_QUERY, { slug });
}

export function getPostBySlug(slug: string): Promise<POST_BY_SLUG_QUERYResult> {
  return sanityClient.fetch(POST_BY_SLUG_QUERY, { slug });
}

// Slugs (getStaticPaths) ----------------------------------------------------

export function getAllServiceSlugs(): Promise<ALL_SERVICE_SLUGS_QUERYResult> {
  return sanityClient.fetch(ALL_SERVICE_SLUGS_QUERY);
}

export async function getAllTherapistSlugs(): Promise<ALL_THERAPIST_SLUGS_QUERYResult> {
  const slugs: ALL_THERAPIST_SLUGS_QUERYResult =
    await sanityClient.fetch(ALL_THERAPIST_SLUGS_QUERY);
  return slugs.filter(isVisibleTherapist);
}

export function getAllPostSlugs(): Promise<ALL_POST_SLUGS_QUERYResult> {
  return sanityClient.fetch(ALL_POST_SLUGS_QUERY);
}

// Landings ------------------------------------------------------------------

export function getLandingBySlug(slug: string): Promise<LANDING_BY_SLUG_QUERYResult> {
  return sanityClient.fetch(LANDING_BY_SLUG_QUERY, { slug });
}

export function getLandingByLocality(locality: string): Promise<LANDING_BY_LOCALITY_QUERYResult> {
  return sanityClient.fetch(LANDING_BY_LOCALITY_QUERY, { locality });
}

// Settings + redirects ------------------------------------------------------

export function getSettings(): Promise<SETTINGS_QUERYResult> {
  return sanityClient.fetch(SETTINGS_QUERY);
}

export function getRedirects(): Promise<REDIRECTS_QUERYResult> {
  return sanityClient.fetch(REDIRECTS_QUERY);
}

// Sitemap -------------------------------------------------------------------

export function getSitemapUrls(): Promise<SITEMAP_URLS_QUERYResult> {
  return sanityClient.fetch(SITEMAP_URLS_QUERY);
}
