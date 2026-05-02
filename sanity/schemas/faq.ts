import { defineField, defineType } from 'sanity';

export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  fields: [
    defineField({
      name: 'question',
      title: 'Pregunta',
      type: 'string',
      validation: (r) => r.required().max(160),
    }),
    defineField({
      name: 'answer',
      title: 'Respuesta',
      type: 'array',
      of: [{ type: 'block' }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'category',
      title: 'Categoría',
      description: 'Para agrupar FAQs en filtros/secciones.',
      type: 'string',
      options: {
        list: [
          { title: 'General', value: 'general' },
          { title: 'Sesiones online', value: 'online' },
          { title: 'Pago y precios', value: 'pago' },
          { title: 'Pareja', value: 'pareja' },
          { title: 'Infanto-juvenil', value: 'infantojuvenil' },
          { title: 'Peritaje', value: 'peritaje' },
        ],
      },
    }),
    defineField({
      name: 'order',
      title: 'Orden',
      type: 'number',
      initialValue: 0,
    }),
  ],
  preview: {
    select: { title: 'question', subtitle: 'category' },
  },
  orderings: [
    { title: 'Orden manual', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] },
  ],
});
