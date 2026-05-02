import { defineField, defineType } from 'sanity';

export const therapist = defineType({
  name: 'therapist',
  title: 'Terapeuta',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Nombre completo',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'name', maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'photo',
      title: 'Foto',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo',
          type: 'string',
          initialValue: ({ document }) => (typeof document?.name === 'string' ? document.name : ''),
        }),
      ],
    }),
    defineField({
      name: 'jobTitle',
      title: 'Cargo / titulación principal',
      description: 'Ej: Psicóloga sanitaria, especialista en EMDR.',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'licenseNumber',
      title: 'Número colegiado',
      description: 'Ej: AO-12345.',
      type: 'string',
    }),
    defineField({
      name: 'specialties',
      title: 'Especialidades',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'service' }] }],
    }),
    defineField({
      name: 'languages',
      title: 'Idiomas',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'Español', value: 'es' },
          { title: 'Inglés', value: 'en' },
          { title: 'Francés', value: 'fr' },
          { title: 'Italiano', value: 'it' },
          { title: 'Portugués', value: 'pt' },
        ],
      },
    }),
    defineField({
      name: 'bio',
      title: 'Bio',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'formation',
      title: 'Formación',
      type: 'array',
      of: [
        defineField({
          name: 'item',
          type: 'object',
          fields: [
            defineField({
              name: 'institution',
              title: 'Institución',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'degree',
              title: 'Título / formación',
              type: 'string',
              validation: (r) => r.required(),
            }),
            defineField({ name: 'year', title: 'Año', type: 'number' }),
          ],
          preview: {
            select: { title: 'degree', subtitle: 'institution' },
          },
        }),
      ],
    }),
    defineField({
      name: 'email',
      title: 'Email (opcional, no se publica si está vacío)',
      type: 'string',
      validation: (r) => r.email(),
    }),
    defineField({
      name: 'order',
      title: 'Orden',
      type: 'number',
      initialValue: 0,
    }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'jobTitle', media: 'photo' },
  },
  orderings: [
    { title: 'Orden manual', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] },
    { title: 'Nombre A-Z', name: 'nameAsc', by: [{ field: 'name', direction: 'asc' }] },
  ],
});
