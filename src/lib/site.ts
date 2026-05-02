/**
 * Constantes del sitio. Punto único de verdad para NAP, navegación y
 * catálogo de servicios. Cualquier cambio aquí se propaga a header, footer,
 * SEO/JSON-LD y schemas de Sanity.
 *
 * TODOs antes de publicar:
 *   - Confirmar `phone` y `phoneE164` con Iván.
 *   - Confirmar `email`.
 *   - Añadir resto de redes sociales reales (Instagram confirmado vacío).
 */

const RAW_SITE_URL = import.meta.env.PUBLIC_SITE_URL ?? 'https://emeterapia.es';

export const SITE = {
  name: 'EME Psicología',
  shortName: 'EME',
  tagline: 'Psicología que se ajusta a ti.',
  url: RAW_SITE_URL.replace(/\/$/, ''),
  email: 'hola@emeterapia.es',
  phone: '+34 000 000 000',
  phoneE164: '+34000000000',
  address: {
    street: 'Av. República Argentina, Edificio Domocenter',
    city: 'Bormujos',
    region: 'Sevilla',
    postalCode: '41930',
    country: 'ES',
  },
  social: {
    instagram: '',
  },
} as const;

export interface NavItem {
  href: string;
  label: string;
  cta?: boolean;
}

export const NAV_PRIMARY: readonly NavItem[] = [
  { href: '/servicios', label: 'Servicios' },
  { href: '/equipo', label: 'Equipo' },
  { href: '/blog', label: 'Blog' },
  { href: '/agenda-tu-cita', label: 'Pedir cita', cta: true },
] as const;

export interface ServiceLink {
  slug: string;
  label: string;
}

export const SERVICES: readonly ServiceLink[] = [
  { slug: 'terapia-individual', label: 'Terapia individual' },
  { slug: 'terapia-pareja', label: 'Terapia de pareja' },
  { slug: 'terapia-familiar', label: 'Terapia familiar' },
  { slug: 'terapia-infantojuvenil', label: 'Terapia infantojuvenil' },
  { slug: 'emdr', label: 'EMDR' },
  { slug: 'peritaje-psicologico', label: 'Peritaje psicológico forense' },
  { slug: 'programas-colectivos', label: 'Programas para colectivos' },
  { slug: 'supervision-mentorizacion', label: 'Supervisión y mentorización' },
] as const;

export const COLLABORATING_UNIVERSITIES: readonly string[] = [
  'VIU',
  'Universidad de Huelva',
  'Universidad de Cádiz',
  'UNIR',
  'Universidad Europea',
] as const;
