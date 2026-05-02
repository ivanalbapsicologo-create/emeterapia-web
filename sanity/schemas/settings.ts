import { defineField, defineType } from 'sanity';

/**
 * Singleton de ajustes globales del sitio. La estructura del Studio fuerza
 * un único documento de tipo `settings` (`sanity/structure.ts`).
 */
export const settings = defineType({
  name: 'settings',
  title: 'Ajustes globales',
  type: 'document',
  fields: [
    defineField({
      name: 'siteName',
      title: 'Nombre del sitio',
      type: 'string',
      initialValue: 'EME Psicología',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline (frase principal)',
      type: 'string',
    }),
    defineField({
      name: 'nap',
      title: 'NAP (nombre, dirección, teléfono)',
      type: 'object',
      fields: [
        defineField({
          name: 'street',
          title: 'Calle',
          type: 'string',
          validation: (r) => r.required(),
        }),
        defineField({
          name: 'city',
          title: 'Localidad',
          type: 'string',
          validation: (r) => r.required(),
        }),
        defineField({
          name: 'region',
          title: 'Provincia',
          type: 'string',
          validation: (r) => r.required(),
        }),
        defineField({
          name: 'postalCode',
          title: 'CP',
          type: 'string',
          validation: (r) => r.required(),
        }),
        defineField({
          name: 'country',
          title: 'País (ISO 3166)',
          type: 'string',
          initialValue: 'ES',
        }),
        defineField({ name: 'phone', title: 'Teléfono (formato local)', type: 'string' }),
        defineField({ name: 'phoneE164', title: 'Teléfono (E.164, sin espacios)', type: 'string' }),
        defineField({
          name: 'email',
          title: 'Email de contacto',
          type: 'string',
          validation: (r) => r.email(),
        }),
      ],
    }),
    defineField({
      name: 'social',
      title: 'Redes sociales',
      type: 'object',
      fields: [
        defineField({ name: 'instagram', title: 'Instagram (URL completa)', type: 'url' }),
        defineField({ name: 'facebook', title: 'Facebook (URL completa)', type: 'url' }),
        defineField({ name: 'linkedin', title: 'LinkedIn (URL completa)', type: 'url' }),
        defineField({ name: 'youtube', title: 'YouTube (URL completa)', type: 'url' }),
      ],
    }),
    defineField({
      name: 'universities',
      title: 'Universidades colaboradoras',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'footerText',
      title: 'Texto adicional del footer',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'defaultOgImage',
      title: 'Open Graph por defecto',
      description: 'Se usa cuando una página no define su propia imagen OG.',
      type: 'image',
      options: { hotspot: true },
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Ajustes globales' }),
  },
});
