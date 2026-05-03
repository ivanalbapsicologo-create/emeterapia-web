import { SITE, SITE_INDEXABLE } from './site';

export interface SeoProps {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
}

export interface SeoOutput {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: 'website' | 'article';
  twitterCard: 'summary_large_image';
  noindex: boolean;
  publishedTime: string | undefined;
  modifiedTime: string | undefined;
  siteName: string;
  locale: string;
}

function resolveDefaultOg(path: string, type: 'website' | 'article'): string {
  // Selecciona la OG estática según el path. Las imágenes se generan
  // manualmente con `pnpm og:generate` y viven en `public/og/`.
  let category = 'default';
  if (type === 'article' || path.startsWith('/blog')) category = 'blog';
  else if (path.startsWith('/servicios')) category = 'servicio';
  else if (path.startsWith('/equipo')) category = 'equipo';
  else if (
    path.startsWith('/psicologo-') ||
    path.startsWith('/terapia-online-') ||
    path.startsWith('/peritaje-')
  )
    category = 'local';
  return `${SITE.url}/og/${category}.png`;
}

export function buildSeo(props: SeoProps): SeoOutput {
  const fullTitle = props.title.includes(SITE.name) ? props.title : `${props.title} | ${SITE.name}`;
  const canonical = new URL(props.path, SITE.url).toString();
  const ogImage = props.image
    ? new URL(props.image, SITE.url).toString()
    : resolveDefaultOg(props.path, props.type ?? 'website');

  return {
    title: fullTitle,
    description: props.description,
    canonical,
    ogTitle: fullTitle,
    ogDescription: props.description,
    ogImage,
    ogType: props.type ?? 'website',
    twitterCard: 'summary_large_image',
    // Si el sitio entero no es indexable, fuerza noindex en todas las páginas.
    // Página por página puede pedir noindex aunque el sitio sí sea indexable.
    noindex: !SITE_INDEXABLE || (props.noindex ?? false),
    publishedTime: props.publishedTime,
    modifiedTime: props.modifiedTime,
    siteName: SITE.name,
    locale: 'es_ES',
  };
}

// JSON-LD ---------------------------------------------------------------------

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PersonInput {
  name: string;
  jobTitle: string;
  image?: string;
  url?: string;
}

export interface ArticleInput {
  title: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified?: string;
  author: PersonInput;
  url: string;
}

export function localBusinessJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': ['MedicalBusiness', 'Psychologist'],
    name: SITE.name,
    url: SITE.url,
    telephone: SITE.phoneE164,
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.region,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
    areaServed: ['Bormujos', 'Aljarafe', 'Sevilla', 'España (online)'],
    priceRange: '€€',
  };
}

export function faqJsonLd(items: readonly FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
}

export function personJsonLd(p: PersonInput): Record<string, unknown> {
  const node: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: p.jobTitle,
    worksFor: { '@type': 'Organization', name: SITE.name, url: SITE.url },
  };
  if (p.image) node.image = p.image;
  if (p.url) node.url = p.url;
  return node;
}

export interface ServiceJsonLdInput {
  name: string;
  description: string;
  url: string;
}

/**
 * Schema MedicalBusiness para una página de servicio concreto.
 * Más específico que el LocalBusiness genérico de la home.
 */
export function serviceJsonLd(s: ServiceJsonLdInput): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': ['MedicalBusiness', 'Psychologist'],
    name: `${s.name} — ${SITE.name}`,
    description: s.description,
    url: s.url,
    serviceType: s.name,
    provider: {
      '@type': 'Organization',
      name: SITE.name,
      url: SITE.url,
    },
    areaServed: ['Bormujos', 'Aljarafe', 'Sevilla', 'España (online)'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.region,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
  };
}

export interface CollectionItem {
  name: string;
  url: string;
}

/**
 * Schema CollectionPage / ItemList para listados (/servicios, /equipo, /blog).
 */
export function collectionJsonLd(
  pageName: string,
  pageDescription: string,
  pageUrl: string,
  items: readonly CollectionItem[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: pageName,
    description: pageDescription,
    url: pageUrl,
    isPartOf: {
      '@type': 'WebSite',
      name: SITE.name,
      url: SITE.url,
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((it, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: it.name,
        url: it.url,
      })),
    },
  };
}

export function articleJsonLd(a: ArticleInput): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.description,
    image: a.image,
    datePublished: a.datePublished,
    dateModified: a.dateModified ?? a.datePublished,
    author: {
      '@type': 'Person',
      name: a.author.name,
      jobTitle: a.author.jobTitle,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      url: SITE.url,
    },
    mainEntityOfPage: a.url,
  };
}
