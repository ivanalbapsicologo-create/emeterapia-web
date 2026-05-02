/**
 * Wrapper de queries GROQ tipadas. Cada función devuelve un tipo concreto
 * para no esparcir `any` por las páginas. Cuando Sanity TypeGen entre en el
 * pipeline (Fase 4) sustituiremos estos tipos por los autogenerados.
 */
import { sanityClient } from '../../sanity/lib/client';

// Tipos de dominio (provisionales hasta TypeGen en Fase 4) ------------------

export interface SanityImage {
  _type: 'image';
  asset: { _ref: string; _type: 'reference' };
  alt?: string;
  caption?: string;
  hotspot?: { x: number; y: number; height: number; width: number };
}

export interface SanitySlug {
  _type: 'slug';
  current: string;
}

export interface ServiceSummary {
  _id: string;
  title: string;
  slug: SanitySlug;
  lead: string;
  heroImage?: SanityImage;
  order?: number;
}

export interface ServiceDetail extends ServiceSummary {
  body?: unknown;
  faqs?: FaqItem[];
  cta?: { label?: string; href?: string };
  seo?: SeoOverride;
}

export interface TherapistSummary {
  _id: string;
  name: string;
  slug: SanitySlug;
  jobTitle: string;
  photo?: SanityImage;
  order?: number;
}

export interface TherapistDetail extends TherapistSummary {
  licenseNumber?: string;
  specialties?: ServiceSummary[];
  languages?: string[];
  bio?: unknown;
  formation?: Array<{ institution: string; degree: string; year?: number }>;
  email?: string;
}

export interface PostSummary {
  _id: string;
  title: string;
  slug: SanitySlug;
  lead: string;
  heroImage?: SanityImage;
  category: string;
  datePublished: string;
  author?: TherapistSummary;
}

export interface PostDetail extends PostSummary {
  body?: unknown;
  dateModified?: string;
  tags?: string[];
  seo?: SeoOverride;
}

export interface FaqItem {
  _id: string;
  question: string;
  answer: unknown;
  category?: string;
  order?: number;
}

export interface SeoOverride {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: SanityImage;
}

export interface SiteSettings {
  siteName: string;
  tagline?: string;
  nap?: {
    street?: string;
    city?: string;
    region?: string;
    postalCode?: string;
    country?: string;
    phone?: string;
    phoneE164?: string;
    email?: string;
  };
  social?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    youtube?: string;
  };
  universities?: string[];
  defaultOgImage?: SanityImage;
}

export interface RedirectRule {
  from: string;
  to: string;
  status: 301 | 302;
}

// Queries -------------------------------------------------------------------

const SERVICE_SUMMARY_PROJECTION = `{
  _id, title, slug, lead, heroImage, order
}`;

const THERAPIST_SUMMARY_PROJECTION = `{
  _id, name, slug, jobTitle, photo, order
}`;

const POST_SUMMARY_PROJECTION = `{
  _id, title, slug, lead, heroImage, category, datePublished,
  author->${THERAPIST_SUMMARY_PROJECTION}
}`;

export function getServices(): Promise<ServiceSummary[]> {
  return sanityClient.fetch(
    `*[_type == "service"] | order(order asc, title asc) ${SERVICE_SUMMARY_PROJECTION}`,
  );
}

export function getServiceBySlug(slug: string): Promise<ServiceDetail | null> {
  return sanityClient.fetch(
    `*[_type == "service" && slug.current == $slug][0]{
      _id, title, slug, lead, heroImage, body, order, cta, seo,
      faqs[]->{_id, question, answer, category, order}
    }`,
    { slug },
  );
}

export function getTherapists(): Promise<TherapistSummary[]> {
  return sanityClient.fetch(
    `*[_type == "therapist"] | order(order asc, name asc) ${THERAPIST_SUMMARY_PROJECTION}`,
  );
}

export function getTherapistBySlug(slug: string): Promise<TherapistDetail | null> {
  return sanityClient.fetch(
    `*[_type == "therapist" && slug.current == $slug][0]{
      _id, name, slug, jobTitle, photo, licenseNumber, languages, bio, formation, email, order,
      specialties[]->${SERVICE_SUMMARY_PROJECTION}
    }`,
    { slug },
  );
}

export function getPosts(limit = 20): Promise<PostSummary[]> {
  return sanityClient.fetch(
    `*[_type == "post"] | order(datePublished desc) [0...$limit] ${POST_SUMMARY_PROJECTION}`,
    { limit },
  );
}

export function getPostBySlug(slug: string): Promise<PostDetail | null> {
  return sanityClient.fetch(
    `*[_type == "post" && slug.current == $slug][0]{
      _id, title, slug, lead, heroImage, body, category, datePublished, dateModified, tags, seo,
      author->${THERAPIST_SUMMARY_PROJECTION}
    }`,
    { slug },
  );
}

export function getSettings(): Promise<SiteSettings | null> {
  return sanityClient.fetch(`*[_type == "settings"][0]`);
}

export function getRedirects(): Promise<RedirectRule[]> {
  return sanityClient.fetch(`*[_type == "redirect"]{ from, to, status } | order(from asc)`);
}
