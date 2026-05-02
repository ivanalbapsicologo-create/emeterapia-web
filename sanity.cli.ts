import { defineCliConfig } from 'sanity/cli';

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET ?? 'production';

if (!projectId) {
  throw new Error(
    'Missing PUBLIC_SANITY_PROJECT_ID. Configura `.env` antes de correr `pnpm sanity:dev` o `pnpm sanity:deploy`.',
  );
}

export default defineCliConfig({
  api: { projectId, dataset },
});
