import { defineField, defineType } from 'sanity';

/**
 * Schema `page` — páginas estáticas de bajo cambio (legales, etc.).
 * Usado por aviso-legal, privacidad, cookies. No tiene SEO sections
 * complejas como `landing` porque no las necesita.
 */
export const page = defineType({
  name: 'page',
  title: 'Página estática',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Título',
      type: 'string',
      validation: (r) => r.required().max(120),
    }),
    defineField({
      name: 'slug',
      title: 'Slug (URL pública)',
      type: 'slug',
      options: { source: 'title', maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'lead',
      title: 'Lead (subtítulo opcional)',
      description: 'Línea breve bajo el título. Si vacío, no se muestra.',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'body',
      title: 'Contenido',
      type: 'array',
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
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Última actualización (visible para el usuario)',
      type: 'date',
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'slug.current' },
  },
});
