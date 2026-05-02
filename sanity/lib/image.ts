import imageUrlBuilder from '@sanity/image-url';
import type { ImageUrlBuilder } from '@sanity/image-url/lib/types/builder';
import type { SanityImageSource } from '@sanity/image-url/lib/types/types';
import { sanityClient } from './client';

const builder = imageUrlBuilder(sanityClient);

/**
 * Devuelve un builder de URL para una imagen de Sanity.
 * Permite encadenar `.width(800).format('webp').url()`.
 */
export function urlFor(source: SanityImageSource): ImageUrlBuilder {
  return builder.image(source);
}
