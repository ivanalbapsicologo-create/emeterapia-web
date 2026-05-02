import { Studio } from 'sanity';
import config from '../../sanity.config';

/**
 * Monta el Sanity Studio v3 dentro de la página `/studio`.
 * Se hidrata con `client:only="react"` desde `[...index].astro`.
 */
export default function StudioRoot() {
  return <Studio config={config} />;
}
