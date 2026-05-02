import { defineField, defineType } from 'sanity';

export const service = defineType({
  name: 'service',
  title: 'Servicio',
  type: 'document',
  groups: [
    { name: 'content', title: 'Contenido', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Título',
      type: 'string',
      group: 'content',
      validation: (r) => r.required().max(80),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'lead',
      title: 'Lead',
      description:
        'Descripción corta (2-3 frases). Se usa en listados y meta description por defecto.',
      type: 'text',
      rows: 3,
      group: 'content',
      validation: (r) => r.required().min(80).max(200),
    }),
    defineField({
      name: 'heroImage',
      title: 'Imagen hero',
      type: 'image',
      group: 'content',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo',
          type: 'string',
          validation: (r) => r.required(),
          description:
            'Describe la imagen para accesibilidad. Vacío solo si la imagen es decorativa (raro en hero).',
        }),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Contenido',
      type: 'array',
      group: 'content',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({ name: 'alt', title: 'Texto alternativo', type: 'string' }),
            defineField({ name: 'caption', title: 'Pie de foto', type: 'string' }),
          ],
        },
      ],
    }),
    defineField({
      name: 'faqs',
      title: 'Preguntas frecuentes',
      type: 'array',
      group: 'content',
      of: [{ type: 'reference', to: [{ type: 'faq' }] }],
    }),
    defineField({
      name: 'cta',
      title: 'Llamada a la acción',
      type: 'object',
      group: 'content',
      fields: [
        defineField({
          name: 'label',
          title: 'Etiqueta',
          type: 'string',
          initialValue: 'Pedir cita',
        }),
        defineField({
          name: 'href',
          title: 'URL destino',
          type: 'string',
          initialValue: '/agenda-tu-cita',
        }),
      ],
    }),
    defineField({
      name: 'order',
      title: 'Orden',
      description: 'Orden de aparición en listados (menor primero).',
      type: 'number',
      group: 'content',
      initialValue: 0,
    }),
    defineField({
      name: 'seo',
      title: 'SEO override',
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
    select: { title: 'title', subtitle: 'lead', media: 'heroImage' },
  },
  orderings: [
    {
      title: 'Orden manual',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
    {
      title: 'Título A-Z',
      name: 'titleAsc',
      by: [{ field: 'title', direction: 'asc' }],
    },
  ],
});
