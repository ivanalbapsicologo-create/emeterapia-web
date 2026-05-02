import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './sanity/schemas';
import { structure } from './sanity/deskStructure';

const PLACEHOLDER = 'placeholder-set-PUBLIC_SANITY_PROJECT_ID-in-env';
const projectId =
  import.meta.env?.PUBLIC_SANITY_PROJECT_ID ?? process.env.PUBLIC_SANITY_PROJECT_ID ?? PLACEHOLDER;
const dataset =
  import.meta.env?.PUBLIC_SANITY_DATASET ?? process.env.PUBLIC_SANITY_DATASET ?? 'production';

if (projectId === PLACEHOLDER) {
  // Permitimos que el build pase para que CI no se rompa en repos sin secret.
  // El Studio mostrará un error visible al usuario al cargar.

  console.warn(
    '[sanity.config] PUBLIC_SANITY_PROJECT_ID no definido. Build continúa con placeholder; el Studio no podrá conectar hasta que rellenes `.env`.',
  );
}

export default defineConfig({
  name: 'eme-psicologia',
  title: 'EME Psicología',
  projectId,
  dataset,
  basePath: '/studio',
  plugins: [structureTool({ structure }), visionTool()],
  schema: { types: schemaTypes },
});
