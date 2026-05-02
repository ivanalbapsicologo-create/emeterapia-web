import type { StructureBuilder, StructureResolver } from 'sanity/structure';

/**
 * Estructura del sidebar del Studio. Crea un panel de "Ajustes globales" que
 * fuerza el documento singleton, y agrupa el resto por tipo.
 */
export const structure: StructureResolver = (S: StructureBuilder) =>
  S.list()
    .title('Contenido')
    .items([
      S.listItem()
        .title('Ajustes globales')
        .id('settings')
        .child(
          S.document().schemaType('settings').documentId('settings').title('Ajustes globales'),
        ),
      S.divider(),
      S.documentTypeListItem('landing').title('Landings'),
      S.documentTypeListItem('service').title('Servicios'),
      S.documentTypeListItem('therapist').title('Equipo'),
      S.documentTypeListItem('post').title('Blog'),
      S.documentTypeListItem('faq').title('FAQs'),
      S.divider(),
      S.documentTypeListItem('redirect').title('Redirecciones (301)'),
    ]);
