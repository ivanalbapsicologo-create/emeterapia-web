import type { SchemaTypeDefinition } from 'sanity';

import { service } from './service';
import { therapist } from './therapist';
import { post } from './post';
import { landing } from './landing';
import { page } from './page';
import { faq } from './faq';
import { settings } from './settings';
import { redirect } from './redirect';

export const schemaTypes: SchemaTypeDefinition[] = [
  // Documentos editables
  service,
  therapist,
  post,
  landing,
  page,
  faq,
  redirect,
  // Singleton
  settings,
];
