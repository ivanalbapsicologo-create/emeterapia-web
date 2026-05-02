import { defineField, defineType } from 'sanity';

export const post = defineType({
  name: 'post',
  title: 'Post de blog',
  type: 'document',
  groups: [
    { name: 'content', title: 'Contenido', default: true },
    { name: 'meta', title: 'Metadatos' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Título',
      type: 'string',
      group: 'content',
      validation: (r) => r.required().max(120),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 100 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'lead',
      title: 'Lead',
      type: 'text',
      rows: 3,
      group: 'content',
      validation: (r) => r.required().max(220),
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
      name: 'author',
      title: 'Autora/o',
      type: 'reference',
      group: 'meta',
      to: [{ type: 'therapist' }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'datePublished',
      title: 'Fecha de publicación',
      type: 'datetime',
      group: 'meta',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'dateModified',
      title: 'Última modificación',
      type: 'datetime',
      group: 'meta',
    }),
    defineField({
      name: 'category',
      title: 'Categoría',
      type: 'string',
      group: 'meta',
      options: {
        list: [
          { title: 'Ansiedad', value: 'ansiedad' },
          { title: 'Depresión', value: 'depresion' },
          { title: 'Pareja', value: 'pareja' },
          { title: 'Familia', value: 'familia' },
          { title: 'Infanto-juvenil', value: 'infantojuvenil' },
          { title: 'EMDR y trauma', value: 'emdr' },
          { title: 'Crecimiento personal', value: 'crecimiento' },
          { title: 'Profesionales', value: 'profesionales' },
          { title: 'Otros', value: 'otros' },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      group: 'meta',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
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
    select: { title: 'title', subtitle: 'category', media: 'heroImage' },
  },
  orderings: [
    {
      title: 'Más recientes',
      name: 'datePublishedDesc',
      by: [{ field: 'datePublished', direction: 'desc' }],
    },
  ],
});
