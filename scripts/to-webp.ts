/* eslint-disable no-console */
/**
 * Convierte los assets PNG/JPG de `public/` a WebP para reducir bytes.
 * Lighthouse marca como mejora 50 KB en `bg/people-warm.jpg` y 6 KB en
 * `logo-lilac.png`. WebP es soportado por todos los navegadores objetivo.
 *
 * Uso:
 *   pnpm tsx scripts/to-webp.ts
 *
 * Idempotente: solo escribe si el archivo no existe ya o si es más
 * antiguo que la fuente.
 */

import { stat, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '..', 'public');

// Solo convertimos los assets donde WebP sale más pequeño que el original.
// `logo-full.png` y `logo-turquoise.png` ya están muy comprimidos: WebP los
// hace crecer, así que se quedan como PNG.
const targets: { src: string; quality: number }[] = [
  { src: 'logo-lilac.png', quality: 92 },
  { src: 'bg/people-warm.jpg', quality: 80 },
  { src: 'bg/people-thinking.jpg', quality: 80 },
];

async function needsRewrite(srcPath: string, outPath: string): Promise<boolean> {
  try {
    const [s, o] = await Promise.all([stat(srcPath), stat(outPath)]);
    return s.mtimeMs > o.mtimeMs;
  } catch {
    return true;
  }
}

async function convert({ src, quality }: { src: string; quality: number }) {
  const srcPath = path.join(publicDir, src);
  const outPath = srcPath.replace(/\.(png|jpe?g)$/i, '.webp');
  if (!(await needsRewrite(srcPath, outPath))) {
    console.log(`✓ ${src} ya está al día`);
    return;
  }
  const buf = await readFile(srcPath);
  const webp = await sharp(buf).webp({ quality, effort: 6 }).toBuffer();
  await writeFile(outPath, webp);
  const ratio = ((webp.byteLength / buf.byteLength) * 100).toFixed(0);
  console.log(
    `→ ${src} → ${path.relative(publicDir, outPath)} ` +
      `(${(buf.byteLength / 1024).toFixed(0)} kB → ${(webp.byteLength / 1024).toFixed(0)} kB, ${ratio}%)`,
  );
}

async function run() {
  for (const t of targets) {
    try {
      await convert(t);
    } catch (err) {
      console.error(`✖ ${t.src}: ${(err as Error).message}`);
    }
  }
}

run().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
