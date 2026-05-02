import { defineField, defineType } from 'sanity';

/**
 * Redirecciones 301/302 desde URLs antiguas (WordPress) hacia nuevas.
 * Se exporta a `vercel.json` o equivalente en build (TODO[migración]).
 */
export const redirect = defineType({
  name: 'redirect',
  title: 'Redirección',
  type: 'document',
  fields: [
    defineField({
      name: 'from',
      title: 'Desde (URL antigua)',
      description: 'Ruta relativa, ej: `/servicios-psicologia/terapia-online/`. Sin dominio.',
      type: 'string',
      validation: (r) =>
        r
          .required()
          .regex(/^\/.*/u, { name: 'starts-with-slash', invert: false })
          .custom((value) => (value && value.includes(' ') ? 'No puede contener espacios.' : true)),
    }),
    defineField({
      name: 'to',
      title: 'Hacia (URL nueva)',
      description: 'Ruta relativa o absoluta. Ej: `/servicios/terapia-individual`.',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'status',
      title: 'Status HTTP',
      type: 'number',
      options: {
        list: [
          { title: '301 (permanente)', value: 301 },
          { title: '302 (temporal)', value: 302 },
        ],
        layout: 'radio',
      },
      initialValue: 301,
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'note',
      title: 'Nota interna',
      description: 'Por qué existe esta redirección. No se publica.',
      type: 'text',
      rows: 2,
    }),
  ],
  preview: {
    select: { title: 'from', subtitle: 'to', status: 'status' },
    prepare: ({ title, subtitle, status }) => ({
      title: typeof title === 'string' ? title : '(sin from)',
      subtitle: `${status ?? '?'} → ${typeof subtitle === 'string' ? subtitle : ''}`,
    }),
  },
  orderings: [{ title: 'From A-Z', name: 'fromAsc', by: [{ field: 'from', direction: 'asc' }] }],
});
