/* eslint-disable no-console */
/**
 * Descarga imágenes de la web actual (emeterapia.es) a `data/wp-images/`
 * para reutilizarlas en el piloto. Sale: `data/wp-images/<slugged>.jpg`.
 *
 * Uso:
 *   pnpm tsx scripts/import-wp-images.ts
 *
 * `data/` está gitignored. Las imágenes que de verdad usaremos en el
 * piloto se mueven luego a `public/images/` o se suben a Sanity.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '..', 'data', 'wp-images');

const PAGES = [
  'https://emeterapia.es/',
  'https://emeterapia.es/equipo_eme/',
  'https://emeterapia.es/peritaje/',
  'https://emeterapia.es/servicios/',
  'https://emeterapia.es/programas-para-colectivos/',
  'https://emeterapia.es/agenda-tu-cita/',
  'https://emeterapia.es/aprendiendo-a-ser-psicologa-mi-experiencia-en-eme-psicologia/',
  'https://emeterapia.es/herramientas-para-calmar-la-ansiedad/',
  'https://emeterapia.es/adiccion-a-las-pantallas-en-la-adolescencia/',
  'https://emeterapia.es/nuevo-servicio-psicologia-infantojuvenil-y-necesidades-educativas-especiales-nee/',
];

function extractImgs(html: string): Array<{ src: string; alt: string }> {
  const out: Array<{ src: string; alt: string }> = [];
  const tagRe = /<img\b([^>]*)>/gi;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(html))) {
    const attrs = m[1] ?? '';
    const srcMatch = /\bsrc=["']([^"']+)["']/i.exec(attrs);
    const altMatch = /\balt=["']([^"']*)["']/i.exec(attrs);
    if (!srcMatch?.[1]) continue;
    const src = srcMatch[1];
    if (!src.startsWith('http') && !src.startsWith('/')) continue;
    out.push({
      src: src.startsWith('/') ? `https://emeterapia.es${src}` : src,
      alt: altMatch?.[1] ?? '',
    });
  }
  return out;
}

function slugifyUrl(url: string, alt: string): string {
  const u = new URL(url);
  const base = path.basename(u.pathname).replace(/\.[a-z0-9]+$/i, '');
  const safeAlt = alt
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 40);
  const ext = path.extname(u.pathname).toLowerCase() || '.jpg';
  const name = safeAlt ? `${base}--${safeAlt}` : base;
  return `${name}${ext}`;
}

async function downloadOne(url: string, target: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`  ✗ ${res.status} ${url}`);
      return false;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(target, buf);
    return true;
  } catch (err) {
    console.warn(`  ✗ ${(err as Error).message} ${url}`);
    return false;
  }
}

async function run() {
  await mkdir(outDir, { recursive: true });
  const seen = new Set<string>();
  let total = 0;
  let saved = 0;

  for (const page of PAGES) {
    console.log(`\n→ ${page}`);
    let html = '';
    try {
      const res = await fetch(page, { headers: { 'User-Agent': 'eme-image-import/1.0' } });
      html = await res.text();
    } catch (err) {
      console.warn(`  ✗ fetch failed: ${(err as Error).message}`);
      continue;
    }

    const imgs = extractImgs(html);
    for (const img of imgs) {
      // Filtra: solo imágenes de wp-content (las del propio sitio)
      if (!img.src.includes('emeterapia.es') && !img.src.includes('wp-content')) continue;
      // Filtra: ignora avatars de Gravatar y trackers
      if (img.src.includes('gravatar') || img.src.includes('pixel.gif')) continue;

      if (seen.has(img.src)) continue;
      seen.add(img.src);
      total += 1;

      const fileName = slugifyUrl(img.src, img.alt);
      const target = path.join(outDir, fileName);
      const ok = await downloadOne(img.src, target);
      if (ok) {
        saved += 1;
        console.log(`  ✓ ${fileName} (alt: "${img.alt || '—'}")`);
      }
    }
  }

  console.log(`\nTotal: ${saved}/${total} images saved to ${path.relative(process.cwd(), outDir)}`);
}

run().catch((err: unknown) => {
  console.error('✖ Import failed:');
  console.error(err);
  process.exit(1);
});
