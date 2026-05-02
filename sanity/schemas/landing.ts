import { defineField, defineType } from 'sanity';

/**
 * Landing modular para variantes locales (Bormujos / Aljarafe / Sevilla / online /
 * peritaje). Construida por bloques. Cada bloque es un objeto tipado y se renderiza
 * con un componente Astro distinto.
 */
export const landing = defineType({
  name: 'landing',
  title: 'Landing',
  type: 'document',
  groups: [
    { name: 'content', title: 'Contenido', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Título interno',
      description: 'Solo visible en el Studio. No se publica.',
      type: 'string',
      group: 'content',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug (URL pública)',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'locality',
      title: 'Localidad / variante',
      type: 'string',
      group: 'content',
      options: {
        list: [
          { title: 'Bormujos', value: 'bormujos' },
          { title: 'Aljarafe', value: 'aljarafe' },
          { title: 'Sevilla', value: 'sevilla' },
          { title: 'Online (España)', value: 'online' },
          { title: 'Peritaje', value: 'peritaje' },
          { title: 'Otra', value: 'otra' },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'sections',
      title: 'Secciones',
      type: 'array',
      group: 'content',
      of: [
        {
          name: 'heroSection',
          title: 'Hero',
          type: 'object',
          fields: [
            defineField({ name: 'eyebrow', title: 'Eyebrow', type: 'string' }),
            defineField({
              name: 'title',
              title: 'Título (h1)',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({ name: 'subtitle', title: 'Subtítulo', type: 'text', rows: 2 }),
            defineField({
              name: 'primaryCtaLabel',
              title: 'CTA primaria — etiqueta',
              type: 'string',
              initialValue: 'Pedir cita',
            }),
            defineField({
              name: 'primaryCtaHref',
              title: 'CTA primaria — destino',
              type: 'string',
              initialValue: '/agenda-tu-cita',
            }),
            defineField({
              name: 'secondaryCtaLabel',
              title: 'CTA secundaria — etiqueta',
              type: 'string',
            }),
            defineField({
              name: 'secondaryCtaHref',
              title: 'CTA secundaria — destino',
              type: 'string',
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'eyebrow' } },
        },
        {
          name: 'richTextSection',
          title: 'Texto enriquecido',
          type: 'object',
          fields: [
            defineField({ name: 'heading', title: 'Encabezado', type: 'string' }),
            defineField({ name: 'body', title: 'Cuerpo', type: 'array', of: [{ type: 'block' }] }),
          ],
          preview: { select: { title: 'heading' } },
        },
        {
          name: 'servicesSection',
          title: 'Sección de servicios',
          type: 'object',
          fields: [
            defineField({ name: 'heading', title: 'Encabezado', type: 'string' }),
            defineField({ name: 'lead', title: 'Lead', type: 'text', rows: 2 }),
            defineField({
              name: 'services',
              title: 'Servicios destacados',
              type: 'array',
              of: [{ type: 'reference', to: [{ type: 'service' }] }],
            }),
          ],
          preview: { select: { title: 'heading' } },
        },
        {
          name: 'testimonialsSection',
          title: 'Testimonios',
          type: 'object',
          fields: [
            defineField({ name: 'heading', title: 'Encabezado', type: 'string' }),
            defineField({
              name: 'items',
              title: 'Testimonios',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'quote',
                      title: 'Cita',
                      type: 'text',
                      rows: 3,
                      validation: (r) => r.required(),
                    }),
                    defineField({ name: 'author', title: 'Autor (alias)', type: 'string' }),
                    defineField({ name: 'context', title: 'Contexto / servicio', type: 'string' }),
                  ],
                  preview: { select: { title: 'quote', subtitle: 'author' } },
                },
              ],
            }),
          ],
          preview: { select: { title: 'heading' } },
        },
        {
          name: 'faqSection',
          title: 'Preguntas frecuentes',
          type: 'object',
          fields: [
            defineField({ name: 'heading', title: 'Encabezado', type: 'string' }),
            defineField({
              name: 'items',
              title: 'FAQs',
              type: 'array',
              of: [{ type: 'reference', to: [{ type: 'faq' }] }],
            }),
          ],
          preview: { select: { title: 'heading' } },
        },
        {
          name: 'ctaSection',
          title: 'CTA final',
          type: 'object',
          fields: [
            defineField({ name: 'heading', title: 'Encabezado', type: 'string' }),
            defineField({ name: 'subtitle', title: 'Subtítulo', type: 'text', rows: 2 }),
            defineField({
              name: 'ctaLabel',
              title: 'CTA etiqueta',
              type: 'string',
              initialValue: 'Pedir cita',
            }),
            defineField({
              name: 'ctaHref',
              title: 'CTA destino',
              type: 'string',
              initialValue: '/agenda-tu-cita',
            }),
          ],
          preview: { select: { title: 'heading' } },
        },
      ],
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'object',
      group: 'seo',
      fields: [
        defineField({
          name: 'metaTitle',
          title: 'Meta título',
          type: 'string',
          validation: (r) => r.max(60).warning('Idealmente 50-60 caracteres.'),
        }),
        defineField({
          name: 'metaDescription',
          title: 'Meta descripción',
          type: 'text',
          rows: 2,
          validation: (r) => r.max(160).warning('Idealmente 140-160 caracteres.'),
        }),
        defineField({
          name: 'ogImage',
          title: 'Open Graph image',
          type: 'image',
          options: { hotspot: true },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'locality' },
  },
});
