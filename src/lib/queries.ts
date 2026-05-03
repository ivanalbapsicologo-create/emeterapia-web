import { defineQuery } from 'groq';

/**
 * Todas las queries GROQ del sitio en un único módulo.
 * `defineQuery` marca el string para que `sanity typegen` infiera el tipo de
 * resultado desde el schema y lo escriba en `sanity.types.ts`.
 *
 * Convenciones:
 *   - Los proyections incluyen `_id` y `slug` siempre que apliquen, para
 *     usarlos como key en listas y en getStaticPaths.
 *   - Las referencias se expanden con `->` cuando vamos a usarlas en plantilla.
 *   - `order` se usa donde existe; en caso contrario alfabético por título.
 */

// Listados ------------------------------------------------------------------

export const SERVICES_INDEX_QUERY = defineQuery(`
  *[_type == "service"] | order(order asc, title asc) {
    _id,
    title,
    "slug": slug.current,
    lead,
    heroImage,
    order
  }
`);

export const THERAPISTS_INDEX_QUERY = defineQuery(`
  *[_type == "therapist"] | order(order asc, name asc) {
    _id,
    name,
    "slug": slug.current,
    jobTitle,
    photo,
    order
  }
`);

export const POSTS_INDEX_QUERY = defineQuery(`
  *[_type == "post"] | order(datePublished desc) {
    _id,
    title,
    "slug": slug.current,
    lead,
    heroImage,
    category,
    datePublished,
    "author": author->{
      _id,
      name,
      "slug": slug.current,
      jobTitle,
      photo
    }
  }
`);

// Detalles ------------------------------------------------------------------

export const SERVICE_BY_SLUG_QUERY = defineQuery(`
  *[_type == "service" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    lead,
    heroImage,
    body,
    order,
    cta,
    seo,
    "faqs": faqs[]->{
      _id,
      question,
      answer,
      category,
      order
    }
  }
`);

export const THERAPIST_BY_SLUG_QUERY = defineQuery(`
  *[_type == "therapist" && slug.current == $slug][0] {
    _id,
    name,
    "slug": slug.current,
    jobTitle,
    photo,
    licenseNumber,
    languages,
    bio,
    formation,
    email,
    order,
    "specialties": specialties[]->{
      _id,
      title,
      "slug": slug.current,
      lead,
      heroImage
    }
  }
`);

export const POST_BY_SLUG_QUERY = defineQuery(`
  *[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    lead,
    heroImage,
    body,
    category,
    datePublished,
    dateModified,
    tags,
    seo,
    "author": author->{
      _id,
      name,
      "slug": slug.current,
      jobTitle,
      photo
    }
  }
`);

// Slugs (para getStaticPaths) -----------------------------------------------

export const ALL_SERVICE_SLUGS_QUERY = defineQuery(`
  *[_type == "service" && defined(slug.current)].slug.current
`);

export const ALL_THERAPIST_SLUGS_QUERY = defineQuery(`
  *[_type == "therapist" && defined(slug.current)].slug.current
`);

export const ALL_POST_SLUGS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current)].slug.current
`);

// Landings ------------------------------------------------------------------

export const LANDING_BY_SLUG_QUERY = defineQuery(`
  *[_type == "landing" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    locality,
    sections[]{
      ...,
      _type == "servicesSection" => {
        ...,
        "services": services[]->{
          _id,
          title,
          "slug": slug.current,
          lead,
          heroImage
        }
      },
      _type == "faqSection" => {
        ...,
        "items": items[]->{
          _id,
          question,
          answer,
          category
        }
      }
    },
    seo
  }
`);

export const LANDING_BY_LOCALITY_QUERY = defineQuery(`
  *[_type == "landing" && locality == $locality][0] {
    _id,
    title,
    "slug": slug.current,
    locality,
    sections[]{
      ...,
      _type == "servicesSection" => {
        ...,
        "services": services[]->{
          _id,
          title,
          "slug": slug.current,
          lead,
          heroImage
        }
      },
      _type == "faqSection" => {
        ...,
        "items": items[]->{
          _id,
          question,
          answer,
          category
        }
      }
    },
    seo
  }
`);

// Páginas estáticas (legales) -----------------------------------------------

export const PAGE_BY_SLUG_QUERY = defineQuery(`
  *[_type == "page" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    lead,
    body,
    updatedAt
  }
`);

export const ALL_PAGE_SLUGS_QUERY = defineQuery(`
  *[_type == "page" && defined(slug.current)].slug.current
`);

// Settings + redirects ------------------------------------------------------

export const SETTINGS_QUERY = defineQuery(`
  *[_type == "settings"][0] {
    siteName,
    tagline,
    nap,
    social,
    universities,
    footerText,
    defaultOgImage
  }
`);

export const REDIRECTS_QUERY = defineQuery(`
  *[_type == "redirect"] | order(from asc) {
    from,
    to,
    status,
    note
  }
`);

// Sitemap (todas las URLs públicas) -----------------------------------------

export const SITEMAP_URLS_QUERY = defineQuery(`
  {
    "services": *[_type == "service" && defined(slug.current)].slug.current,
    "therapists": *[_type == "therapist" && defined(slug.current)].slug.current,
    "posts": *[_type == "post" && defined(slug.current)]{ "slug": slug.current, datePublished, dateModified },
    "landings": *[_type == "landing" && defined(slug.current)].slug.current
  }
`);
